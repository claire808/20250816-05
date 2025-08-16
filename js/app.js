const video = document.getElementById('video');
const canvas = document.getElementById('output');
const ctx = canvas.getContext('2d');

document.getElementById('start-camera').onclick = async () => {
  const stream = await navigator.mediaDevices.getUserMedia({ video: true });
  video.srcObject = stream;
};

// 簡單FaceMesh初始化
const faceMesh = new FaceMesh({locateFile: (file) => {
  return `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`;
}});
faceMesh.setOptions({maxNumFaces: 1, refineLandmarks: true});

faceMesh.onResults((results) => {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(results.image, 0, 0, canvas.width, canvas.height);

  if (results.multiFaceLandmarks && results.multiFaceLandmarks.length > 0) {
    const landmarks = results.multiFaceLandmarks[0];
    // 畫頭帶模擬 (簡化)
    ctx.fillStyle = 'rgba(0,255,0,0.6)';
    ctx.fillRect(canvas.width/4, canvas.height/8, canvas.width/2, 20);

    // 嘴巴打開檢測 (兔子泡泡)
    const topLip = landmarks[13];
    const bottomLip = landmarks[14];
    if (Math.abs(topLip.y - bottomLip.y) > 0.02) {
      ctx.fillStyle = 'white';
      ctx.beginPath();
      ctx.arc(canvas.width/2, canvas.height*0.9, 20, 0, 2*Math.PI);
      ctx.fill();
    }
  }
});

const camera = new Camera(video, {
  onFrame: async () => {
    await faceMesh.send({image: video});
  },
  width: 480,
  height: 640
});
camera.start();
