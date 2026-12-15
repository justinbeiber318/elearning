import { motion } from "framer-motion";
import { Mail, MapPin, Phone, SendHorizonal } from "lucide-react";
import Reveal from "../animations/ScrollRevealAnimation";

const contactItems = [
  {
    icon: Mail,
    label: "Email tư vấn",
    value: "hello@unilearn.vn",
    desc: "Tiếp nhận thông tin đăng ký, tư vấn chương trình và hợp tác đào tạo.",
  },
  {
    icon: Phone,
    label: "Hotline",
    value: "1900 1234",
    desc: "Hỗ trợ nhanh các nhu cầu về khóa học, lịch khai giảng và học phí.",
  },
  {
    icon: MapPin,
    label: "Văn phòng",
    value: "Hà Nội",
    desc: "Sẵn sàng kết nối trực tuyến hoặc tư vấn theo lịch hẹn trực tiếp.",
  },
];

const container = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.1,
    },
  },
};

const item = {
  hidden: { opacity: 0, y: 24 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" },
  },
};

export default function ContactSection() {
  return (
    <section className="relative overflow-hidden py-24 text-white">
      <div className="absolute inset-0 bg-gradient-to-b from-[#020617] via-[#081221] to-[#020617]" />
      <div className="absolute left-0 top-0 h-[420px] w-[420px] bg-blue-500/10 blur-3xl" />
      <div className="absolute bottom-0 right-0 h-[420px] w-[420px] bg-amber-500/10 blur-3xl" />

      <div className="relative z-10 mx-auto grid max-w-7xl gap-12 px-6 lg:grid-cols-[0.95fr_1.05fr]">
        <Reveal>
          <div>
            <span className="inline-flex rounded-full border border-blue-400/20 bg-blue-500/10 px-4 py-1 text-sm font-medium uppercase tracking-[0.2em] text-blue-300">
              Liên hệ
            </span>

            <h2 className="mt-5 text-4xl font-bold md:text-5xl">
              Kết nối với chúng tôi để được
              <span className="text-amber-400"> tư vấn đúng nhu cầu</span>
            </h2>

            <p className="mt-5 max-w-xl text-base leading-8 text-slate-300 md:text-lg">
              Nếu bạn cần tư vấn lộ trình học, đăng ký chương trình phù hợp hoặc
              trao đổi về hợp tác đào tạo, đội ngũ của chúng tôi luôn sẵn sàng
              hỗ trợ nhanh chóng và rõ ràng.
            </p>

            <motion.div
              variants={container}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.2 }}
              className="mt-10 space-y-4"
            >
              {contactItems.map((itemData) => {
                const Icon = itemData.icon;

                return (
                  <motion.div
                    key={itemData.label}
                    variants={item}
                    whileHover={{ x: 4 }}
                    className="group relative rounded-[22px] bg-gradient-to-r from-blue-500/60 via-amber-400/40 to-blue-500/60 p-[1px]"
                  >
                    <div className="flex gap-4 rounded-[22px] border border-white/10 bg-[#020617]/90 p-5 backdrop-blur-xl transition-all duration-500 group-hover:shadow-[0_20px_50px_rgba(0,0,0,0.45)]">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500/20 to-amber-500/20 text-amber-300">
                        <Icon size={22} />
                      </div>

                      <div>
                        <p className="text-sm text-slate-500">{itemData.label}</p>
                        <p className="mt-1 text-lg font-semibold text-white">
                          {itemData.value}
                        </p>
                        <p className="mt-2 text-sm leading-6 text-slate-400">
                          {itemData.desc}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          </div>
        </Reveal>

        <Reveal>
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
            className="relative rounded-[28px] bg-gradient-to-r from-blue-500/60 via-amber-400/40 to-blue-500/60 p-[1px]"
          >
            <div className="group relative rounded-[28px] border border-white/10 bg-[#020617]/90 p-8 backdrop-blur-xl">
              <div className="absolute inset-0 rounded-[28px] opacity-0 transition duration-500 group-hover:opacity-100">
                <div className="absolute inset-0 max-w-full rounded-[28px] bg-gradient-to-br from-blue-500/8 via-transparent to-amber-500/8" />
              </div>

              <div className="relative">
                <div className="mb-6">
                  <h3 className="text-2xl font-semibold text-white">
                    Gửi yêu cầu tư vấn
                  </h3>
                  <p className="mt-2 text-sm leading-7 text-slate-400">
                    Điền thông tin để đội ngũ liên hệ lại và tư vấn chương trình
                    học phù hợp với mục tiêu của anh.
                  </p>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <input
                    className="w-full rounded-xl border border-white/10 bg-[#020617]/70 px-4 py-3 text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/20"
                    placeholder="Họ và tên"
                  />
                  <input
                    className="w-full rounded-xl border border-white/10 bg-[#020617]/70 px-4 py-3 text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/20"
                    placeholder="Số điện thoại / Email"
                  />
                </div>

                <input
                  className="mt-4 w-full rounded-xl border border-white/10 bg-[#020617]/70 px-4 py-3 text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/20"
                  placeholder="Chương trình anh đang quan tâm"
                />

                <textarea
                  rows="5"
                  className="mt-4 w-full rounded-xl border border-white/10 bg-[#020617]/70 px-4 py-3 text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/20"
                  placeholder="Chia sẻ thêm nhu cầu, mục tiêu học tập hoặc câu hỏi anh muốn được tư vấn"
                />

                <button className="group/btn relative mt-5 inline-flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 px-6 py-3 font-semibold text-white transition-all duration-300 hover:scale-[1.015] hover:shadow-[0_20px_40px_rgba(37,99,235,0.25)]">
                  <span className="absolute inset-0 opacity-0 transition group-hover/btn:opacity-100">
                    <span className="absolute left-[-120%] top-0 h-full w-[120%] skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent animate-[shine_1.6s_linear_infinite]" />
                  </span>
                  <SendHorizonal size={18} className="relative z-10" />
                  <span className="relative z-10">Gửi yêu cầu ngay</span>
                </button>
              </div>
            </div>
          </motion.div>
        </Reveal>
      </div>
    </section>
  );
}