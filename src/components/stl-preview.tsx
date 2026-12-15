"use client";

import { useEffect, useRef, useState } from "react";

/** Small rotatable 3D preview of an STL design file. Three.js loads only when this is shown. */
export function StlPreview({ url, label }: { url: string; label: string }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    let disposed = false;
    let cleanup = () => {};

    void (async () => {
      try {
        const THREE = await import("three");
        const { STLLoader } = await import("three/examples/jsm/loaders/STLLoader.js");
        const { OrbitControls } = await import("three/examples/jsm/controls/OrbitControls.js");
        const response = await fetch(url);
        if (!response.ok) throw new Error("download failed");
        const geometry = new STLLoader().parse(await response.arrayBuffer());
        if (disposed) return;

        geometry.computeVertexNormals();
        geometry.center();
        geometry.computeBoundingSphere();
        const radius = geometry.boundingSphere?.radius || 30;

        const width = mount.clientWidth || 480;
        const height = mount.clientHeight || 320;
        const scene = new THREE.Scene();
        scene.background = new THREE.Color("#F5F7F6");
        const camera = new THREE.PerspectiveCamera(35, width / height, radius / 100, radius * 20);
        camera.position.set(0, -radius * 1.2, radius * 2.6);
        scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8a8a, 1.6));
        const light = new THREE.DirectionalLight(0xffffff, 1.4);
        light.position.set(radius, radius * 2, radius * 3);
        scene.add(light);
        const mesh = new THREE.Mesh(
          geometry,
          new THREE.MeshStandardMaterial({ color: 0xf1e3d3, roughness: 0.55, metalness: 0.05 })
        );
        scene.add(mesh);

        const renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.setSize(width, height);
        mount.appendChild(renderer.domElement);
        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;

        let frame = 0;
        const tick = () => {
          controls.update();
          renderer.render(scene, camera);
          frame = requestAnimationFrame(tick);
        };
        tick();
        const resize = () => {
          const w = mount.clientWidth || width;
          camera.aspect = w / height;
          camera.updateProjectionMatrix();
          renderer.setSize(w, height);
        };
        window.addEventListener("resize", resize);
        setStatus("ready");

        cleanup = () => {
          cancelAnimationFrame(frame);
          window.removeEventListener("resize", resize);
          controls.dispose();
          renderer.dispose();
          geometry.dispose();
          renderer.domElement.remove();
        };
      } catch {
        if (!disposed) setStatus("error");
      }
    })();

    return () => {
      disposed = true;
      cleanup();
    };
  }, [url]);

  return (
    <div className="relative border border-[var(--pd-border)] bg-[#F5F7F6]">
      <div ref={mountRef} className="h-[320px] w-full" aria-label={`3D preview of ${label}`} />
      {status !== "ready" && (
        <p className="absolute inset-0 flex items-center justify-center text-[12px] text-[var(--pd-muted)]">
          {status === "loading" ? "Loading 3D preview…" : "Preview unavailable. Download the file to view it."}
        </p>
      )}
      {status === "ready" && (
        <p className="absolute bottom-2 left-3 text-[11px] text-[var(--pd-muted)]">Drag to rotate · scroll to zoom</p>
      )}
    </div>
  );
}
