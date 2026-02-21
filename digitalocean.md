curl -X POST \
 -H 'Content-Type: application/json' \
 -H 'Authorization: Bearer '$DO_TOKEN'' \
 -d '{
"spec": {
"name": "mcp-ai-backend",
"region": "blr1",
"services": [
{
"name": "mcp-ai-backend-orchestration",
"dockerfile_path": "/Dockerfile",
"instance_count": 2,
"instance_size_slug": "apps-s-1vcpu-1gb",
"http_port": 3000,
"github": {
"repo": "makaweys/mcp-ai-backend-orchestration",
"branch": "main",
"deploy_on_push": true
},
"source_dir": "/"
}
],
"alerts": [
{
"rule": "DEPLOYMENT_FAILED"
},
{
"rule": "DOMAIN_FAILED"
}
],
"ingress": {
"rules": [
{
"match": {
"path": {
"prefix": "/"
}
},
"component": {
"name": "mcp-ai-backend-orchestration"
}
}
]
}
},
"project_id": "b8ca1634-96ff-42dd-8538-d4bb2a51ab06"
}' \
 'https://api.digitalocean.com/v2/apps'
