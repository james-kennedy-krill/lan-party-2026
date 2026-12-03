# Blender Server POC

Generate a lava lamp or arcade cabinet, choose its color and height, and inspect
the exported GLB in a three.js canvas. The frontend and API run on one origin.
The Time Machine checkout needs no changes to run this demo.

## Run on a workstation

Use Node.js 24 and Blender. The native run was tested with Blender 5.3.

```sh
cd blender-server
npm ci
BLENDER_BIN=/Applications/Blender.app/Contents/MacOS/Blender npm start
```

Open [the workshop](http://localhost:8080). On Linux, run `npm start` if
`blender` is on your PATH. The server defaults to `127.0.0.1:8080`.
Set `PORT` to pick a different port or `DATA_DIR` to move the model directory.

## Run on EC2

On a Linux EC2 instance with Docker installed, copy this folder to the instance
and run from inside it.

```sh
docker build -t blender-server .
docker run -d --name blender-server --restart unless-stopped \
  --init --cpus=2 --memory=3g -p 127.0.0.1:8080:8080 blender-server
```

The image installs Debian's Blender package and runs the service as a non-root
user. On your workstation, forward the port over the instance's existing SSH
connection and open [the workshop](http://localhost:8080).

```sh
ssh -N -L 8080:127.0.0.1:8080 YOUR_USER@YOUR_EC2_HOST
```

Use `docker logs blender-server` to inspect errors and `curl -fsS
http://127.0.0.1:8080/healthz` on EC2 to check the HTTP process. The forwarding
setup lets you try the demo without opening port 8080 in the security group.
For shared access, put an authenticated HTTPS endpoint in front of the app.

## API

```sh
curl -i http://127.0.0.1:8080/api/jobs \
  -H 'Content-Type: application/json' \
  -d '{"type":"lava-lamp","color":"#ab66ff","height":1.2}'
```

The API returns HTTP 202 with an `id` and `statusUrl`. Poll that URL until
`status` is `ready` or `failed`. On success, resolve `modelUrl` against the
API origin and pass it to three.js `GLTFLoader.loadAsync()`. Add the returned
`gltf.scene` to your scene. The prop origin is at floor level, Y is up, and
height is expressed in meters.

The service accepts `lava-lamp` and `arcade-cabinet`, six-digit hex colors,
and heights from 0.5 to 3 meters. Each request runs a checked-in Blender Python
script in a fresh process with a 60-second timeout. The API accepts one active
job at a time and replies with 429 and `Retry-After` when at capacity. Job
statuses live in memory and expire after an hour. Models are stored on local
disk, with access tied to the current server process.

The POC uses procedural templates and has no Blender MCP or LLM dependency. To
call it from the deployed Time Machine frontend, route the API and model paths
through the same HTTPS origin, or explicitly configure cross-origin access.
S3 and durable job state can be added if models need to survive instance
replacement or be served by multiple workers.
