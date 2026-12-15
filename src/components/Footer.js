export default function Footer(){

  return(

    <footer className="bg-gray-900 text-gray-400 py-16">

      <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-4 gap-10">

        <div>

          <h3 className="text-white font-bold text-lg">
            UniLearn
          </h3>

          <p className="mt-3">
            Nền tảng elearning hiện đại dành cho học viên cần học tập để phát triển kỹ năng và sự nghiệp.
          </p>

        </div>

        <div>

          <h4 className="text-white font-semibold mb-4">
            Khóa học
          </h4>

          <p>Phát triển web</p>
          <p>Marketing</p>
          <p>Khoa học dữ liệu</p>

        </div>

        <div>

          <h4 className="text-white font-semibold mb-4">
            Công ty
          </h4>

          <p>Giới thiệu</p>
          <p>Cơ hội nghề nghiệp</p>
          <p>Liên hệ</p>

        </div>

        <div>

          <h4 className="text-white font-semibold mb-4">
            Theo dõi chúng tôi trên
          </h4>

          <p>Facebook</p>
          <p>Twitter</p>
          <p>LinkedIn</p>

        </div>

      </div>

    </footer>

  )

}