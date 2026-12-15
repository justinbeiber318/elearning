import { motion } from 'framer-motion';
import { ArrowRight, ClipboardCheck, FileText, Rocket, SearchCheck } from 'lucide-react';
import Reveal from '../animations/ScrollRevealAnimation';

const steps = [
  {
    icon: FileText,
    title: 'Để lại thông tin',
    desc: 'Gửi nhu cầu để hệ thống tiếp nhận.',
    tag: 'Khởi tạo',
  },
  {
    icon: SearchCheck,
    title: 'Xác định lộ trình',
    desc: 'Đề xuất hướng học phù hợp với mục tiêu.',
    tag: 'Phân tích',
  },
  {
    icon: ClipboardCheck,
    title: 'Chọn chương trình',
    desc: 'So khớp nội dung, thời lượng và cấp độ.',
    tag: 'Lựa chọn',
  },
  {
    icon: Rocket,
    title: 'Bắt đầu học',
    desc: 'Kích hoạt tài khoản và vào học ngay.',
    tag: 'Triển khai',
  },
];

export default function AdmissionsSection() {
  const loopSteps = [...steps, ...steps];

  return (
    <section className="relative overflow-hidden py-24 text-white">
      <div className="absolute inset-0 bg-gradient-to-b from-[#020617] via-[#07111f] to-[#020617]" />
      <div className="absolute left-0 top-10 h-[360px] w-[360px] bg-blue-600/10 blur-3xl" />
      <div className="absolute bottom-0 right-0 h-[360px] w-[360px] bg-amber-500/10 blur-3xl" />

      <div className="relative z-10 mx-auto max-w-7xl px-6">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex rounded-full border border-blue-400/20 bg-blue-500/10 px-4 py-1 text-sm font-medium uppercase tracking-[0.2em] text-blue-300">
              Quy trình bắt đầu
            </span>

            <h2 className="mt-5 text-4xl font-bold md:text-5xl">
              Gọn, nhanh và <span className="text-amber-400">liền mạch</span>
            </h2>

            <p className="mt-4 text-base leading-8 text-slate-400 md:text-lg">
              Hành trình được sắp xếp theo dạng flow liên tục để người xem cảm nhận rõ tiến trình từ tiếp nhận đến kích
              hoạt học tập.
            </p>
          </div>
        </Reveal>

        <Reveal>
          <div className="relative mt-16">
            <div className="pointer-events-none absolute left-0 top-0 bottom-0 z-10 w-20 bg-gradient-to-r from-[#020617] to-transparent" />
            <div className="pointer-events-none absolute right-0 top-0 bottom-0 z-10 w-20 bg-gradient-to-l from-[#020617] to-transparent" />

            <div className="overflow-hidden py-4">
              <motion.div
                className="flex w-max gap-6"
                animate={{ x: ['0%', '-50%'] }}
                transition={{
                  duration: 18,
                  repeat: Infinity,
                  ease: 'linear',
                }}
              >
                {loopSteps.map((step, index) => {
                  const Icon = step.icon;
                  const realIndex = index % steps.length;

                  return (
                    <div
                      key={`${step.title}-${index}`}
                      className="group relative w-[280px] shrink-0 rounded-[26px] bg-gradient-to-r from-blue-500/60 via-amber-400/40 to-blue-500/60 p-[1px]"
                    >
                      <div className="relative h-full rounded-[26px] border border-white/10 bg-[#020617]/90 p-6 backdrop-blur-xl transition-all duration-500 group-hover:-translate-y-2 group-hover:shadow-[0_26px_60px_rgba(0,0,0,0.45)]">
                        <div className="absolute inset-0 rounded-[26px] opacity-0 transition duration-500 group-hover:opacity-100">
                          <div className="absolute inset-0 rounded-[26px] bg-gradient-to-br from-blue-500/10 via-transparent to-amber-500/10" />
                        </div>

                        <div className="relative z-10 mb-5 flex items-center justify-between">
                          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500/20 to-amber-500/20 text-amber-300">
                            <Icon size={24} />
                          </div>

                          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-slate-300">
                            {step.tag}
                          </span>
                        </div>

                        <div className="relative z-10">
                          <div className="mb-3 flex items-center gap-3">
                            <span className="text-sm font-semibold text-blue-300">0{realIndex + 1}</span>
                            <span className="h-px flex-1 bg-gradient-to-r from-blue-400/40 to-transparent" />
                          </div>

                          <h3 className="text-xl font-semibold text-white">{step.title}</h3>
                          <p className="mt-3 text-sm leading-7 text-slate-400">{step.desc}</p>
                        </div>

                        <div className="relative z-10 mt-6 flex items-center justify-between border-t border-white/10 pt-4">
                          <span className="text-xs uppercase tracking-[0.18em] text-slate-500">Bước</span>
                          <span className="flex items-center gap-1 text-xs text-amber-300">
                            Tiếp theo <ArrowRight size={14} />
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </motion.div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

