import { useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import { Float, OrbitControls, useAnimations, useGLTF } from "@react-three/drei";
import FloatingElements from "../components/common/ui/FloatingElements";

function HeroMascot() {
  const { scene, animations } = useGLTF(
    `${process.env.PUBLIC_URL}/assets/ai_kitchen__just_a_bit_fun.glb`
  );

  const { actions } = useAnimations(animations, scene);

  useEffect(() => {
    if (!actions) return;

    const firstAnimation = Object.values(actions)[0];

    if (firstAnimation) {
      firstAnimation.reset().fadeIn(0.4).play();
    }
  }, [actions]);

  return (
    <Float speed={2} rotationIntensity={0.35} floatIntensity={0.8}>
      <primitive
        object={scene}
        scale={1}
        position={[0, -1.2, 0]}
        rotation={[0, -0.25, 0]}
      />
    </Float>
  );
}

useGLTF.preload(`${process.env.PUBLIC_URL}/assets/ai_kitchen__just_a_bit_fun.glb`);

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden py-24 text-white lg:py-32">
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `url('${process.env.PUBLIC_URL}/assets/hero-background.png')`,
        }}
      />

      <div className="absolute inset-0 bg-[#020617]/65" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#020617]/40 via-[#020617]/20 to-[#020617]" />

      <div className="pointer-events-none absolute inset-0 z-[4]">
        <FloatingElements />
      </div>

      <div className="relative z-10 mx-auto flex min-h-[560px] max-w-7xl items-center justify-center px-6">
        <div className="flex max-w-3xl flex-col items-center text-center">
          <span className="inline-flex rounded-full border border-blue-400/20 bg-blue-500/10 px-4 py-1 text-sm font-medium text-blue-300 backdrop-blur-md">
            Nền tảng đào tạo trực tuyến
          </span>

          <h1 className="mt-6 max-w-3xl text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">
            Học tập trực tuyến
            <span className="text-amber-300"> dễ dàng hơn</span>
          </h1>

          <p className="mt-6 max-w-2xl text-base text-slate-300 sm:text-lg">
            Nền tảng elearning giúp quản lý khóa học, học viên và doanh thu trong
            một hệ thống duy nhất.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <button className="rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 px-6 py-3 font-semibold text-white transition duration-300 hover:scale-[1.05] hover:shadow-[0_20px_40px_rgba(37,99,235,0.35)]">
              Khám phá khóa học
            </button>

            <button className="rounded-xl border border-white/10 bg-white/5 px-6 py-3 text-white backdrop-blur-md transition duration-300 hover:border-amber-400/30 hover:bg-amber-400/10">
              Nhận tư vấn
            </button>
          </div>
        </div>

        <div className="pointer-events-none absolute right-[-2rem] top-1/2 z-20 hidden h-[260px] w-[260px] -translate-y-1/2 sm:block md:right-0 md:h-[300px] md:w-[300px] lg:right-4 lg:h-[360px] lg:w-[360px] xl:right-[-1rem] xl:h-[400px] xl:w-[400px]">
          <div className="absolute inset-8 rounded-full bg-amber-300/20 blur-3xl" />

          <Canvas
            camera={{ position: [0, 0, 5], fov: 35 }}
            gl={{ alpha: true, antialias: true }}
          >
            <ambientLight intensity={1.4} />
            <directionalLight position={[3, 4, 5]} intensity={2.2} />
            <pointLight position={[-3, 2, 3]} intensity={1.5} color="#60a5fa" />
            <pointLight position={[3, -2, 2]} intensity={1.2} color="#fbbf24" />

            <HeroMascot />

            <OrbitControls
              enableZoom={false}
              enablePan={false}
              enableRotate={false}
            />
          </Canvas>
        </div>
      </div>
    </section>
  );
}
