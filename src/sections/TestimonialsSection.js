import { motion } from "framer-motion";
import { Quote, Star } from "lucide-react";
import Reveal from "../animations/ScrollRevealAnimation";

const reviews = [
  {
    name: "Nguyễn Minh Anh",
    role: "Học viên Data Career Track",
    text: "Khóa học được thiết kế rất thực tế, bài giảng dễ theo dõi và có định hướng rõ ràng. Sau khoảng 3 tháng học nghiêm túc, mình đã tự tin ứng tuyển và bắt đầu công việc mới.",
  },
  {
    name: "Trần Quốc Bảo",
    role: "Học viên Frontend Program",
    text: "Điểm mình thích nhất là hệ thống học online rất trực quan, nội dung được sắp xếp logic và có nhiều bài thực hành giúp mình học tới đâu dùng được tới đó.",
  },
  {
    name: "Lê Thu Hà",
    role: "Học viên Digital Marketing",
    text: "Giảng viên hỗ trợ sát, phản hồi nhanh và luôn giải thích theo hướng rất dễ hiểu. Mình cảm nhận rõ đây không chỉ là nơi dạy kiến thức mà còn đồng hành với học viên.",
  },
];

const container = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.16,
      delayChildren: 0.1,
    },
  },
};

const item = {
  hidden: { opacity: 0, y: 26 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" },
  },
};

export default function TestimonialsSection() {
  return (
    <section className="relative overflow-hidden py-24 text-white">
      <div className="absolute inset-0 bg-gradient-to-b from-[#020617] via-[#071221] to-[#020617]" />
      <div className="absolute left-1/4 top-0 h-[420px] w-[420px] bg-blue-500/10 blur-3xl" />
      <div className="absolute bottom-0 right-1/4 h-[420px] w-[420px] bg-amber-500/10 blur-3xl" />

      <div className="relative z-10 mx-auto max-w-7xl px-6">
        <Reveal>
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex rounded-full border border-amber-400/20 bg-amber-400/10 px-4 py-1 text-sm font-medium uppercase tracking-[0.2em] text-amber-300">
              Phản hồi học viên
            </span>

            <h2 className="mt-5 text-4xl font-bold md:text-5xl">
              Những trải nghiệm thực tế từ
              <span className="text-blue-300"> người đã trực tiếp học</span>
            </h2>

            <p className="mt-5 text-base leading-8 text-slate-300 md:text-lg">
              Mỗi phản hồi là một minh chứng cho chất lượng nội dung, trải
              nghiệm học tập và sự đồng hành của đội ngũ giảng viên trong suốt
              quá trình học viên phát triển năng lực.
            </p>
          </div>
        </Reveal>

        <Reveal>
          <motion.div
            variants={container}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.2 }}
            className="mt-14 grid gap-8 md:grid-cols-3"
          >
            {reviews.map((review) => (
              <motion.div
                key={review.name}
                variants={item}
                whileHover={{ y: -8, scale: 1.01 }}
                className="group relative"
              >
                <div className="relative rounded-[24px] bg-gradient-to-r from-blue-500/60 via-amber-400/40 to-blue-500/60 p-[1px]">
                  <div className="relative rounded-[24px] border border-white/10 bg-[#020617]/90 p-7 backdrop-blur-xl transition-all duration-500 group-hover:shadow-[0_26px_70px_rgba(0,0,0,0.5)]">
                    <div className="mb-5 flex items-center justify-between">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500/20 to-amber-500/20 text-amber-300">
                        <Quote size={22} />
                      </div>

                      <div className="flex items-center gap-1 text-amber-300">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} size={16} className="fill-amber-300" />
                        ))}
                      </div>
                    </div>

                    <p className="text-sm italic leading-8 text-slate-300">
                      “{review.text}”
                    </p>

                    <div className="mt-7 flex items-center gap-4 border-t border-white/10 pt-5">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-white/5 text-sm font-semibold text-white">
                        {review.name.split(" ").slice(-1)[0][0]}
                      </div>

                      <div>
                        <p className="font-semibold text-white">{review.name}</p>
                        <p className="text-sm text-slate-400">{review.role}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </Reveal>
      </div>
    </section>
  );
}