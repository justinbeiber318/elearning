import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";

const cards = [
  {
    title: "Quản lý khóa học",
    content: "Theo dõi tiến độ học viên và khóa học.",
    image:
      "https://images.unsplash.com/photo-1522202176988-66273c2fd55f",
  },
  {
    title: "Học trực tuyến",
    content: "Sinh viên học mọi lúc mọi nơi.",
    image:
      "https://images.squarespace-cdn.com/content/v1/5930dc9237c5817c00b10842/1580787196232-OFFSS3R8JS1EASS7OLX8/e-learning-2.jpg",
  },
  {
    title: "Giảng viên chuyên môn",
    content: "Đội ngũ giảng viên hàng đầu.",
    image:
      "https://images.unsplash.com/photo-1503676260728-1c00da094a0b",
  },
  {
    title: "Hỗ trợ 24/7",
    content: "Đội ngũ hỗ trợ luôn sẵn sàng giúp đỡ.",
    image:
      "https://cgvtelecom.vn/wp-content/uploads/2023/03/24-7-la-gi.jpg",
  },
  {
    title: "Báo cáo chi tiết",
    content: "Phân tích hiệu quả khóa học và học viên.",
    image:
      "https://sudospaces.com/hoconlineleanh/2022/11/khoa-hoc-phan-tich-tai-chinh-online.jpg",
  }
];

export default function DashboardCards() {
  const [index, setIndex] = useState(0);

  const handleDragEnd = (event, info) => {
    if (info.offset.y > 100 && index < cards.length - 1) {
      setIndex((prev) => prev + 1);
    }
  };

  return (
    <div className="relative w-full max-w-[700px] mx-auto h-[350px]">

      <AnimatePresence>
        {cards.slice(index).map((card, i) => {
          const isTop = i === 0;

          return (
            <motion.div
              key={index + i}
              drag={isTop ? "y" : false}
              dragElastic={0.4}
              onDragEnd={handleDragEnd}
              initial={{
                scale: 1 - i * 0.05,
                y: i * 15,
                rotate: i === 0 ? 0 : -4 + i * 2,
              }}
              animate={{
                scale: 1 - i * 0.05,
                y: i * 15,
                rotate: i === 0 ? 0 : -4 + i * 2,
              }}
              exit={{ y: 200, opacity: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 20 }}
              className="absolute w-full rounded-2xl overflow-hidden"
              style={{ zIndex: cards.length - i }}
            >

              {/* gradient border */}
              <div className="relative p-[1px] rounded-2xl bg-gradient-to-r from-blue-500 via-amber-400 to-blue-500 bg-[length:200%] animate-[borderMove_6s_linear_infinite]">

                <div className="bg-[#020617] backdrop-blur border border-white/10 rounded-2xl overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_25px_60px_rgba(0,0,0,0.8)]">

                  {/* IMAGE */}
                  <div className="relative">
                    <img
                      src={card.image}
                      alt=""
                      className="w-full h-52 object-cover"
                    />

                    <div className="absolute inset-0 bg-black/40"></div>
                  </div>

                  {/* TEXT */}
                  <div className="p-5">
                    <h3 className="font-semibold text-white text-lg">
                      {card.title}
                    </h3>

                    <p className="text-gray-400 text-sm mt-2">
                      {card.content}
                    </p>
                  </div>

                </div>

              </div>

            </motion.div>
          );
        })}
      </AnimatePresence>

    </div>
  );
}