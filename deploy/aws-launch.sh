#!/usr/bin/env bash
# Launch Cups on a free-tier EC2 using credentials in aws.keys
# Run from repo root:
#   bash deploy/aws-launch.sh
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

KEYS="$ROOT/aws.keys"
if [[ ! -f "$KEYS" ]]; then
  echo "missing aws.keys (ACCESS_KEY: ... / SECRET_ACCESS_KEY: ...)"
  exit 1
fi

if [[ -x "$ROOT/.venv-aws/bin/aws" ]]; then
  AWS="$ROOT/.venv-aws/bin/aws"
elif command -v aws >/dev/null 2>&1; then
  AWS="$(command -v aws)"
else
  echo "aws cli not found — creating local venv…"
  python3 -m venv "$ROOT/.venv-aws"
  "$ROOT/.venv-aws/bin/pip" install -q 'awscli>=1.32'
  AWS="$ROOT/.venv-aws/bin/aws"
fi

export AWS_ACCESS_KEY_ID
export AWS_SECRET_ACCESS_KEY
AWS_ACCESS_KEY_ID="$(sed -n 's/^ACCESS_KEY:[[:space:]]*//p' "$KEYS" | tr -d '\r')"
AWS_SECRET_ACCESS_KEY="$(sed -n 's/^SECRET_ACCESS_KEY:[[:space:]]*//p' "$KEYS" | tr -d '\r')"
export AWS_DEFAULT_REGION="${AWS_DEFAULT_REGION:-us-east-1}"
export AWS_EC2_METADATA_DISABLED=true

NAME="cafe-pass"
KEY_NAME="cafe-pass-key"
SG_NAME="cafe-pass-sg"
PEM="$ROOT/deploy/${KEY_NAME}.pem"

echo "==> identity"
"$AWS" sts get-caller-identity

echo "==> finding Ubuntu 24.04 AMI"
AMI="$("$AWS" ec2 describe-images \
  --owners 099720109477 \
  --filters \
    "Name=name,Values=ubuntu/images/hvm-ssd-gp3/ubuntu-noble-24.04-amd64-server-*" \
    "Name=state,Values=available" \
  --query 'sort_by(Images,&CreationDate)[-1].ImageId' \
  --output text)"
if [[ -z "$AMI" || "$AMI" == "None" ]]; then
  AMI="$("$AWS" ec2 describe-images \
    --owners 099720109477 \
    --filters \
      "Name=name,Values=ubuntu/images/hvm-ssd/ubuntu-noble-24.04-amd64-server-*" \
      "Name=state,Values=available" \
    --query 'sort_by(Images,&CreationDate)[-1].ImageId' \
    --output text)"
fi
echo "AMI=$AMI"

echo "==> default VPC"
VPC="$("$AWS" ec2 describe-vpcs --filters Name=isDefault,Values=true --query 'Vpcs[0].VpcId' --output text)"
SUBNET="$("$AWS" ec2 describe-subnets --filters "Name=vpc-id,Values=$VPC" --query 'Subnets[0].SubnetId' --output text)"
echo "VPC=$VPC SUBNET=$SUBNET"

echo "==> key pair"
if [[ ! -f "$PEM" ]]; then
  "$AWS" ec2 delete-key-pair --key-name "$KEY_NAME" >/dev/null 2>&1 || true
  "$AWS" ec2 create-key-pair --key-name "$KEY_NAME" --query 'KeyMaterial' --output text >"$PEM"
  chmod 400 "$PEM"
  echo "wrote $PEM"
else
  echo "reusing $PEM"
fi

echo "==> security group"
SG="$("$AWS" ec2 describe-security-groups --filters "Name=group-name,Values=$SG_NAME" "Name=vpc-id,Values=$VPC" --query 'SecurityGroups[0].GroupId' --output text 2>/dev/null || true)"
if [[ -z "$SG" || "$SG" == "None" ]]; then
  SG="$("$AWS" ec2 create-security-group --group-name "$SG_NAME" --description "Cups Cafe Pass" --vpc-id "$VPC" --query 'GroupId' --output text)"
  "$AWS" ec2 authorize-security-group-ingress --group-id "$SG" --ip-permissions \
    "IpProtocol=tcp,FromPort=22,ToPort=22,IpRanges=[{CidrIp=0.0.0.0/0,Description=ssh}]" \
    "IpProtocol=tcp,FromPort=80,ToPort=80,IpRanges=[{CidrIp=0.0.0.0/0,Description=http}]" \
    "IpProtocol=tcp,FromPort=443,ToPort=443,IpRanges=[{CidrIp=0.0.0.0/0,Description=https}]" \
    >/dev/null
fi
echo "SG=$SG"

ITYPE="t3.micro"
if ! "$AWS" ec2 describe-instance-types --instance-types "$ITYPE" >/dev/null 2>&1; then
  ITYPE="t2.micro"
fi

echo "==> launch $ITYPE"
INSTANCE="$("$AWS" ec2 run-instances \
  --image-id "$AMI" \
  --instance-type "$ITYPE" \
  --key-name "$KEY_NAME" \
  --security-group-ids "$SG" \
  --subnet-id "$SUBNET" \
  --associate-public-ip-address \
  --block-device-mappings '[{"DeviceName":"/dev/sda1","Ebs":{"VolumeSize":20,"VolumeType":"gp3","DeleteOnTermination":true}}]' \
  --tag-specifications "ResourceType=instance,Tags=[{Key=Name,Value=$NAME}]" \
  --query 'Instances[0].InstanceId' \
  --output text)"
echo "INSTANCE=$INSTANCE"

echo "==> wait running"
"$AWS" ec2 wait instance-running --instance-ids "$INSTANCE"

echo "==> elastic IP"
ALLOC="$("$AWS" ec2 allocate-address --domain vpc --query 'AllocationId' --output text)"
"$AWS" ec2 associate-address --instance-id "$INSTANCE" --allocation-id "$ALLOC" >/dev/null
IP="$("$AWS" ec2 describe-addresses --allocation-ids "$ALLOC" --query 'Addresses[0].PublicIp' --output text)"
echo "IP=$IP"

cat >"$ROOT/deploy/ec2-connection.txt" <<EOF
INSTANCE=$INSTANCE
IP=$IP
PEM=$PEM
SSH=ssh -i $PEM ubuntu@$IP
SITE=http://$IP
EOF

echo
echo "EC2 is up. Next: bash deploy/aws-bootstrap-remote.sh"
echo "  ssh: ssh -i $PEM ubuntu@$IP"
echo "  site (after bootstrap): http://$IP"
echo
echo "Saved deploy/ec2-connection.txt"
