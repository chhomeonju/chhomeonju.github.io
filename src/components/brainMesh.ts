let request: Promise<void> | undefined;

/** Loads the cortical surface once, whichever hero asks for it first. */
export function loadBrainMesh() {
  if (window.meshes) return Promise.resolve();
  return request ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = '/mesh-data.js';
    script.onload = () => resolve();
    script.onerror = () => { request = undefined; reject(new Error('The brain surface did not load.')); };
    document.head.appendChild(script);
  });
}
