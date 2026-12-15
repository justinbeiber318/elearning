const courses = [
  {
    id: "python-101",
    title: "Python for Data Science",
    slug: "python-for-data-science",
    category: "Development",
    price: 49,
    students: 1200,
    lessons: 7,
    duration: "18 giờ",
    level: "Cơ bản đến nâng cao",
    rating: 4.8,
    description:
      "Học Python từ cơ bản đến nâng cao, áp dụng vào phân tích dữ liệu và machine learning.",
    image: "/assets/istockphoto-1284202542-612x612.jpg",
    previewVideo:
      "/assets/YTSave.com_YouTube_Khoa-hoc-lap-trinh-Python-co-ban-Bai-1-G_Media_NZj6LI5a9vc_003_480p.mp4",
    curriculum: [
      {
        id: "python-lesson-1",
        title: "Giới thiệu ngôn ngữ lập trình Python",
        duration: "18:00",
        videoUrl:
          "/assets/YTSave.com_YouTube_Khoa-hoc-lap-trinh-Python-co-ban-Bai-1-G_Media_NZj6LI5a9vc_003_480p.mp4",
        content: `Python là ngôn ngữ lập trình bậc cao, dễ học, cú pháp ngắn gọn và rất phổ biến trong nhiều lĩnh vực như AI, web, khoa học dữ liệu và tự động hóa.

Nội dung chính:
- Lịch sử hình thành của Python.
- Đặc điểm nổi bật: dễ học, đa nền tảng, thư viện phong phú.
- Ứng dụng thực tế của Python.
- Làm quen với công cụ lập trình Python.

Mục tiêu:
- Hiểu Python là gì.
- Biết lý do nên học Python.
- Nhận diện các lĩnh vực ứng dụng phổ biến của Python.`,
      },
      {
        id: "python-lesson-2",
        title: "Cài đặt môi trường Python",
        duration: "20:00",
        videoUrl:
          "/assets/YTSave.com_YouTube_Khoa-hoc-lap-trinh-Python-co-ban-Bai-2-C_Media_jf-q_dG8WzI_003_480p.mp4",
        content: `Bài học hướng dẫn cài đặt Python và công cụ soạn thảo để bắt đầu lập trình.

Nội dung chính:
- Tải Python tại python.org.
- Cài đặt Python và tích chọn "Add Python to PATH".
- Kiểm tra phiên bản bằng lệnh python --version.
- Cài đặt Sublime Text hoặc IDLE.
- Tạo file Python đầu tiên.

Mục tiêu:
- Biết cài Python đúng cách.
- Hiểu ý nghĩa của PATH.
- Sẵn sàng môi trường để viết và chạy chương trình.`,
      },
      {
        id: "python-lesson-3",
        title: "Chạy file Python",
        duration: "22:00",
        videoUrl:
          "/assets/YTSave.com_YouTube_Khoa-hoc-lap-trinh-Python-co-ban-Bai-3-C_Media_QFxqY8qv42E_003_480p.mp4",
        content: `Bài học giúp học sinh biết các cách chạy chương trình Python.

Nội dung chính:
- Phân biệt Interactive Mode và Script Mode.
- Chạy file bằng Command Prompt.
- Chạy file bằng Sublime Text với Ctrl + B.
- Chạy file bằng IDLE với F5.
- Xử lý lỗi PATH và lỗi sai đường dẫn.

Mục tiêu:
- Biết chạy file .py bằng nhiều cách.
- Hiểu quy trình viết, lưu và chạy chương trình.
- Làm quen với thao tác cơ bản trên môi trường lập trình.`,
      },
      {
        id: "python-lesson-4",
        title: "Comment trong Python",
        duration: "18:00",
        videoUrl:
          "/assets/YTSave.com_YouTube_Khoa-hoc-lap-trinh-Python-co-ban-Bai-4-C_Media_t3dERE9T5yg_003_480p.mp4",
        content: `Bài học giới thiệu ghi chú trong Python để giúp mã nguồn dễ hiểu hơn.

Nội dung chính:
- Comment một dòng bằng dấu #.
- Comment nhiều dòng bằng ''' hoặc """.
- Ứng dụng của comment khi debug và giải thích mã.
- Quy tắc viết comment ngắn gọn, rõ ràng.

Mục tiêu:
- Biết sử dụng comment đúng cú pháp.
- Viết code có chú thích rõ ràng.
- Hiểu tầm quan trọng của comment trong lập trình.`,
        practice: {
          starterCode: `# Hãy thêm comment mô tả chương trình bên dưới

print("Hello Python")`,
          expectedKeyword: "#",
          testCases: [
            {
              input: "Thêm một dòng comment trước lệnh print",
              expected: "Có chứa ký tự #",
            },
          ],
        },
      },
      {
        id: "python-lesson-5",
        title: "Biến trong Python",
        duration: "21:00",
        videoUrl:
          "/assets/YTSave.com_YouTube_Khoa-hoc-lap-trinh-Python-co-ban-Bai-5-B_Media_8X9QZQZQZQ_003_480p.mp4",
        content: `Bài học giúp học sinh hiểu biến là gì và cách sử dụng biến trong Python.

Nội dung chính:
- Khái niệm biến và phép gán.
- Khai báo và khởi tạo biến.
- Tính chất định kiểu động của Python.
- Quy tắc đặt tên biến.
- Gán nhiều biến trên cùng một dòng.

Mục tiêu:
- Khai báo biến đúng cú pháp.
- Đặt tên biến đúng chuẩn.
- Vận dụng biến vào các bài toán đơn giản.`,
        practice: {
          starterCode: `a = 5
b = 7

# Hãy tạo biến total lưu tổng của a và b
`,
          expectedKeyword: "total=a+b",
          testCases: [
            {
              input: "a = 5, b = 7",
              expected: "12",
            },
            {
              input: "Tạo biến total",
              expected: "total = a + b",
            },
          ],
        },
      },
      {
        id: "python-lesson-6",
        title: "Kiểu số trong Python",
        duration: "24:00",
        videoUrl:
          "/assets/YTSave.com_YouTube_Khoa-hoc-lap-trinh-Python-co-ban-Bai-6-K_Media_8X9QZQZQZQ_003_480p.mp4",
        content: `Bài học giới thiệu các kiểu dữ liệu số trong Python.

Nội dung chính:
- Số nguyên int.
- Số thực float.
- Số phức complex.
- Toán tử số học: +, -, *, /, //, %, **.
- Dùng type() để kiểm tra kiểu dữ liệu.
- Giới thiệu Decimal để xử lý tính toán chính xác.

Mục tiêu:
- Phân biệt các kiểu số cơ bản.
- Sử dụng đúng toán tử số học.
- Hiểu sai số của float trong thực tế.`,
        practice: {
          starterCode: `x = 10
y = 3

# Hãy in ra phép chia lấy phần nguyên của x cho y
`,
          expectedKeyword: "print(x//y)",
          testCases: [
            {
              input: "x = 10, y = 3",
              expected: "3",
            },
          ],
        },
      },
      {
        id: "python-lesson-7",
        title: "Kiểu chuỗi trong Python",
        duration: "23:00",
        videoUrl:
          "/assets/YTSave.com_YouTube_Khoa-hoc-lap-trinh-Python-co-ban-Bai-7-K_Media_8X9QZQZQZQ_003_480p.mp4",
        content: `Bài học giúp học sinh làm quen với chuỗi trong Python.

Nội dung chính:
- Tạo chuỗi bằng nháy đơn, nháy kép, nháy ba.
- Escape sequence như \\n, \\t, \\\\, \\".
- Raw string.
- Ghép chuỗi bằng +.
- Lặp chuỗi bằng *.
- Kiểm tra độ dài bằng len().

Mục tiêu:
- Biết tạo và hiển thị chuỗi đúng cú pháp.
- Xử lý được ký tự đặc biệt.
- Vận dụng chuỗi vào các bài toán hiển thị văn bản.`,
        practice: {
          starterCode: `first_name = "Huy"
last_name = "Le"

# Hãy tạo biến full_name bằng cách ghép first_name và last_name
`,
          expectedKeyword: 'full_name=first_name+" "+last_name',
          testCases: [
            {
              input: `first_name = "Huy", last_name = "Le"`,
              expected: "Huy Le",
            },
          ],
        },
      },
    ],
  },

  {
    id: "java-101",
    title: "Java Core Programming",
    slug: "java-core-programming",
    category: "Development",
    price: 59,
    students: 980,
    lessons: 8,
    duration: "22 giờ",
    level: "Cơ bản đến trung cấp",
    rating: 4.7,
    description:
      "Khóa học Java từ nền tảng đến lập trình hướng đối tượng, phù hợp cho người mới bắt đầu và học sinh, sinh viên.",
    image:
      "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=1200&q=80",
    previewVideo: "https://www.w3schools.com/html/mov_bbb.mp4",
    curriculum: [
      {
        id: "java-lesson-1",
        title: "Tổng quan về ngôn ngữ lập trình Java",
        duration: "25:00",
        videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
        content: `Java là ngôn ngữ lập trình hướng đối tượng, độc lập nền tảng và rất phổ biến trong phát triển phần mềm doanh nghiệp, Android và hệ thống lớn.

Nội dung chính:
- Lịch sử hình thành Java.
- Đặc điểm nổi bật: OOP, đa nền tảng, an toàn, mạnh mẽ.
- JVM và nguyên lý "Write Once, Run Anywhere".
- Lý do nên học Java.
- Tiềm năng nghề nghiệp và hệ sinh thái Java.

Mục tiêu:
- Hiểu Java là gì.
- Biết vì sao Java vẫn phổ biến.
- Nhận diện các lĩnh vực ứng dụng của Java.`,
      },
      {
        id: "java-lesson-2",
        title: "Các khái niệm cơ bản trong Java",
        duration: "35:00",
        videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
        content: `Bài học giới thiệu những khái niệm nền tảng để bắt đầu với Java.

Nội dung chính:
- Comment trong Java: //, /* */, /** */.
- Các kiểu dữ liệu nguyên thủy.
- Biến và quy tắc đặt tên.
- Ép kiểu dữ liệu.
- Phạm vi của biến: local, instance, static.

Mục tiêu:
- Hiểu cấu trúc cơ bản của chương trình Java.
- Khai báo biến đúng kiểu.
- Phân biệt các dạng comment và phạm vi biến.`,
      },
      {
        id: "java-lesson-3",
        title: "Kiểu dữ liệu, biến và ép kiểu",
        duration: "30:00",
        videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
        content: `Bài học tập trung vào hệ thống kiểu dữ liệu của Java và cách làm việc với biến.

Nội dung chính:
- 8 kiểu dữ liệu nguyên thủy.
- Khai báo, gán giá trị cho biến.
- Ép kiểu ngầm định và tường minh.
- So sánh kiểu tĩnh của Java với kiểu động ở ngôn ngữ khác.

Mục tiêu:
- Chọn đúng kiểu dữ liệu.
- Hiểu khi nào cần ép kiểu.
- Tránh lỗi mất dữ liệu khi chuyển kiểu.`,
        practice: {
          starterCode: `public class Main {
  public static void main(String[] args) {
    int a = 5;
    int b = 10;

    // Tạo biến sum để lưu tổng của a và b
  }
}`,
          expectedKeyword: "intsum=a+b;",
          testCases: [
            {
              input: "a = 5, b = 10",
              expected: "15",
            },
          ],
        },
      },
      {
        id: "java-lesson-4",
        title: "Toán tử trong Java",
        duration: "32:00",
        videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
        content: `Bài học giúp học sinh sử dụng thành thạo toán tử trong Java.

Nội dung chính:
- Toán tử số học: +, -, *, /, %.
- Toán tử so sánh: ==, !=, >, <, >=, <=.
- Toán tử logic: &&, ||, !.
- Toán tử gán và gán kết hợp.
- Toán tử tăng giảm ++, --.
- Phân biệt i++ và ++i.

Mục tiêu:
- Viết biểu thức đúng cú pháp.
- Hiểu ưu tiên toán tử.
- Phân biệt hậu tố và tiền tố khi tăng biến.`,
      },
      {
        id: "java-lesson-5",
        title: "Cấu trúc rẽ nhánh trong Java",
        duration: "36:00",
        videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
        content: `Bài học giới thiệu cách điều khiển luồng chương trình bằng câu lệnh điều kiện.

Nội dung chính:
- Cấu trúc if.
- Cấu trúc if...else.
- Cấu trúc if...else if.
- Rẽ nhánh lồng nhau.
- Switch...case và vai trò của break.
- So sánh if...else với switch...case.

Mục tiêu:
- Biết lựa chọn cấu trúc rẽ nhánh phù hợp.
- Xây dựng điều kiện logic chính xác.
- Tránh lỗi thiếu break hoặc dùng sai điều kiện.`,
      },
      {
        id: "java-lesson-6",
        title: "Vòng lặp trong Java",
        duration: "34:00",
        videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
        content: `Bài học giúp học sinh làm chủ các cấu trúc lặp trong Java.

Nội dung chính:
- Vòng lặp for.
- Vòng lặp while.
- Vòng lặp do...while.
- Vòng lặp lồng nhau.
- Câu lệnh break và continue.
- Phòng tránh vòng lặp vô tận.

Mục tiêu:
- Biết dùng vòng lặp để tối ưu mã.
- Phân biệt các loại vòng lặp.
- Vận dụng vào các bài toán tính tổng, in mẫu, duyệt dữ liệu.`,
      },
      {
        id: "java-lesson-7",
        title: "String trong Java",
        duration: "38:00",
        videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
        content: `Bài học giới thiệu lớp String và các thao tác phổ biến trên chuỗi.

Nội dung chính:
- Khai báo và tạo chuỗi.
- Tính bất biến của String.
- So sánh == và equals().
- Các phương thức: length(), charAt(), substring(), replace(), trim().
- So sánh chuỗi và xử lý văn bản.
- Giới thiệu StringBuilder.

Mục tiêu:
- Hiểu String là đối tượng.
- So sánh chuỗi đúng cách.
- Xử lý văn bản cơ bản trong Java.`,
      },
      {
        id: "java-lesson-8",
        title: "Hàm trong Java",
        duration: "40:00",
        videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
        content: `Bài học giúp học sinh biết cách chia chương trình thành các hàm nhỏ để dễ quản lý.

Nội dung chính:
- Khái niệm method trong Java.
- Cấu trúc khai báo hàm.
- Hàm có return và hàm void.
- Tham số và đối số.
- Truyền tham trị trong Java.
- Gọi hàm và tái sử dụng mã lệnh.

Mục tiêu:
- Tự viết được method đơn giản.
- Biết thiết kế tham số và kiểu trả về.
- Áp dụng hàm để chia nhỏ bài toán.`,
        practice: {
          starterCode: `public class Main {
  static int sum(int a, int b) {
    // return tong cua a va b
  }
}`,
          expectedKeyword: "returna+b;",
          testCases: [
            {
              input: "sum(2, 3)",
              expected: "5",
            },
            {
              input: "sum(10, 5)",
              expected: "15",
            },
          ],
        },
      },
    ],
  },

  {
    id: "cpp-101",
    title: "C++ Programming Fundamentals",
    slug: "cpp-programming-fundamentals",
    category: "Development",
    price: 55,
    students: 860,
    lessons: 7,
    duration: "20 giờ",
    level: "Cơ bản đến trung cấp",
    rating: 4.6,
    description:
      "Khóa học C++ dành cho người mới bắt đầu, tập trung vào tư duy lập trình, cấu trúc điều khiển, hàm và thuật toán cơ bản.",
    image: "/assets/OIP.jpg",
    previewVideo: "/assets/cpp-intro.mp4.mp4",
    curriculum: [
      {
        id: "cpp-lesson-1",
        title: "Làm quen với ngôn ngữ lập trình C++",
        duration: "25:00",
        videoUrl: "/assets/cpp-intro.mp4.mp4",
        content: `Bài học giới thiệu ngôn ngữ lập trình C++ và cấu trúc cơ bản của một chương trình.

Nội dung chính:
- Khái niệm ngôn ngữ lập trình.
- C++ là gì và vai trò của C++.
- Cấu trúc cơ bản của chương trình C++.
- Thư viện, hàm main(), cout.
- Viết chương trình "Hello World".

Mục tiêu:
- Hiểu C++ là gì.
- Nhận diện cấu trúc chương trình cơ bản.
- Viết được chương trình C++ đầu tiên.`,
      },
      {
        id: "cpp-lesson-2",
        title: "Các toán tử cơ bản trong C++",
        duration: "28:00",
        videoUrl: "/assets/cpp-lesson-2.mp4.mp4",
        content: `Bài học giúp học sinh sử dụng các toán tử phổ biến trong C++.

Nội dung chính:
- Toán tử số học.
- Toán tử so sánh.
- Toán tử logic.
- Toán tử gán.
- Viết chương trình thực hiện các phép tính cơ bản.

Mục tiêu:
- Hiểu khái niệm toán tử.
- Biết dùng toán tử trong biểu thức.
- Vận dụng vào các bài toán tính toán đơn giản.`,
      },
      {
        id: "cpp-lesson-3",
        title: "Cấu trúc rẽ nhánh trong C++",
        duration: "30:00",
        videoUrl: "/assets/cpp-lesson-3.mp4.mp4",
        content: `Bài học giới thiệu các cấu trúc điều kiện trong C++.

Nội dung chính:
- Câu lệnh if.
- Câu lệnh if...else.
- Câu lệnh if...else if.
- Câu lệnh switch...case.
- Phân biệt khi nào dùng if...else và switch...case.

Mục tiêu:
- Biết lập trình điều kiện trong C++.
- Vận dụng vào các bài toán kiểm tra chẵn lẻ, đậu rớt, ngày trong tuần.`,
        practice: {
          starterCode: `#include <iostream>
using namespace std;

int main() {
  int n = 4;

  // Viet cau lenh if de kiem tra n la so chan
  return 0;
}`,
          expectedKeyword: "if(n%2==0)",
          testCases: [
            {
              input: "n = 4",
              expected: "So chan",
            },
          ],
        },
      },
      {
        id: "cpp-lesson-4",
        title: "Giải bài tập rẽ nhánh trong C++",
        duration: "26:00",
        videoUrl: "/assets/cpp-lesson-4.mp4.mp4",
        content: `Bài học luyện tập các bài toán ứng dụng cấu trúc rẽ nhánh.

Nội dung chính:
- Kiểm tra số chẵn lẻ.
- Kiểm tra điểm đậu hay rớt.
- In tháng hoặc ngày trong tuần bằng switch...case.
- Phân tích điều kiện và chọn cấu trúc phù hợp.

Mục tiêu:
- Củng cố kiến thức về rẽ nhánh.
- Thành thạo viết chương trình điều kiện.
- Tăng khả năng phân tích bài toán.`,
      },
      {
        id: "cpp-lesson-5",
        title: "Vòng lặp trong C++",
        duration: "32:00",
        videoUrl: "/assets/cpp-lesson-5.mp4.mp4",
        content: `Bài học giúp học sinh sử dụng vòng lặp để tối ưu chương trình.

Nội dung chính:
- Vòng lặp for.
- Vòng lặp while.
- Vòng lặp do...while.
- Sự khác nhau giữa các loại vòng lặp.
- Bài toán in dãy số và tính tổng.

Mục tiêu:
- Biết chọn vòng lặp phù hợp.
- Sử dụng vòng lặp để tránh lặp mã.
- Giải các bài toán có tính lặp.`,
      },
      {
        id: "cpp-lesson-6",
        title: "Hàm trong C++",
        duration: "30:00",
        videoUrl: "",
        content: `Bài học giới thiệu hàm và cách chia chương trình thành các phần nhỏ.

Nội dung chính:
- Khái niệm hàm.
- Vai trò của hàm trong chương trình.
- Cấu trúc khai báo hàm.
- Hàm có giá trị trả về và hàm không trả về.
- Ví dụ: hàm tính tổng, bình phương.

Mục tiêu:
- Biết khai báo và gọi hàm.
- Tái sử dụng mã bằng hàm.
- Viết chương trình rõ ràng và dễ bảo trì.`,
        practice: {
          starterCode: `#include <iostream>
using namespace std;

int sum(int a, int b) {
  // return tong cua a va b
}

int main() {
  cout << sum(3, 4);
  return 0;
}`,
          expectedKeyword: "returna+b;",
          testCases: [
            {
              input: "sum(3, 4)",
              expected: "7",
            },
            {
              input: "sum(10, 2)",
              expected: "12",
            },
          ],
        },
      },
      {
        id: "cpp-lesson-7",
        title: "Phân tích độ phức tạp thuật toán",
        duration: "27:00",
        videoUrl: "",
        content: `Bài học giới thiệu khái niệm độ phức tạp thuật toán trong lập trình.

Nội dung chính:
- Độ phức tạp là gì.
- Ký hiệu Big-O.
- Các mức độ phổ biến: O(1), O(n), O(n²).
- Liên hệ giữa vòng lặp và số bước thực hiện.
- So sánh hiệu quả giữa các thuật toán đơn giản.

Mục tiêu:
- Hiểu ý nghĩa của việc phân tích thuật toán.
- Nhận diện độ phức tạp cơ bản.
- Rèn tư duy tối ưu chương trình.`,
      },
    ],
  },
  {
  id: "html-101",
  title: "HTML & CSS Fundamentals",
  slug: "html-css-fundamentals",
  category: "Development",
  price: 45,
  students: 1100,
  lessons: 7,
  duration: "18 giờ",
  level: "Cơ bản đến trung cấp",
  rating: 4.7,
  description:
    "Khóa học HTML & CSS dành cho người mới bắt đầu, giúp xây dựng giao diện web từ nền tảng đến responsive layout hiện đại.",
  image: "/assets/html-course.jpg",
  previewVideo: "/assets/html-intro.mp4",
  curriculum: [
    {
      id: "html-lesson-1",
      title: "Giới thiệu HTML và cấu trúc trang web",
      duration: "20:00",
      videoUrl: "/assets/html-intro.mp4",
      content: `HTML là ngôn ngữ đánh dấu dùng để xây dựng cấu trúc nội dung cho trang web.

Nội dung chính:
- HTML là gì.
- Vai trò của HTML trong website.
- Cấu trúc cơ bản của một file HTML.
- Các thẻ html, head, body.
- Tạo trang HTML đầu tiên.

Mục tiêu:
- Hiểu HTML dùng để làm gì.
- Biết cấu trúc cơ bản của một trang web.
- Tạo được file HTML đơn giản.`,
    },
    {
      id: "html-lesson-2",
      title: "Các thẻ văn bản cơ bản trong HTML",
      duration: "24:00",
      videoUrl: "/assets/html-lesson-2.mp4",
      content: `Bài học giới thiệu các thẻ văn bản thường dùng trong HTML.

Nội dung chính:
- Thẻ tiêu đề h1 đến h6.
- Thẻ đoạn văn p.
- Thẻ xuống dòng br.
- Thẻ in đậm strong, in nghiêng em.
- Cách trình bày nội dung văn bản trên web.

Mục tiêu:
- Sử dụng đúng các thẻ văn bản cơ bản.
- Biết phân biệt tiêu đề và đoạn văn.
- Trình bày nội dung rõ ràng trên web.`,
      practice: {
        starterCode: `<!DOCTYPE html>
<html>
  <body>
    <!-- Hãy thêm một tiêu đề h1 và một đoạn văn p vào đây -->
  </body>
</html>`,
        expectedKeyword: "<h1>",
        testCases: [
          {
            input: "Tạo 1 tiêu đề và 1 đoạn văn",
            expected: "Có chứa thẻ h1 và p",
          },
        ],
      },
    },
    {
      id: "html-lesson-3",
      title: "Danh sách và liên kết trong HTML",
      duration: "22:00",
      videoUrl: "/assets/html-lesson-3.mp4",
      content: `Bài học hướng dẫn tạo danh sách và liên kết trong HTML.

Nội dung chính:
- Danh sách có thứ tự ol.
- Danh sách không thứ tự ul.
- Phần tử danh sách li.
- Thẻ liên kết a.
- Thuộc tính href.
- Thuộc tính target.

Mục tiêu:
- Biết tạo menu hoặc danh sách nội dung.
- Gắn liên kết đến trang khác.
- Hiểu cách hoạt động của href.`,
      practice: {
        starterCode: `<!DOCTYPE html>
<html>
  <body>
    <!-- Hãy tạo một liên kết đến https://example.com -->
  </body>
</html>`,
        expectedKeyword: '<a href="https://example.com">',
        testCases: [
          {
            input: "Tạo link example.com",
            expected: "Có thẻ a và thuộc tính href hợp lệ",
          },
        ],
      },
    },
    {
      id: "html-lesson-4",
      title: "Hình ảnh và bảng trong HTML",
      duration: "26:00",
      videoUrl: "/assets/html-lesson-4.mp4",
      content: `Bài học giúp học sinh hiển thị hình ảnh và dữ liệu dạng bảng.

Nội dung chính:
- Thẻ img và thuộc tính src, alt.
- Tạo bảng với table, tr, th, td.
- Thuộc tính colspan và rowspan cơ bản.
- Vai trò của alt trong SEO và accessibility.

Mục tiêu:
- Chèn được hình ảnh vào web.
- Tạo bảng dữ liệu cơ bản.
- Hiểu ý nghĩa của thuộc tính alt.`,
    },
    {
      id: "html-lesson-5",
      title: "Form và input trong HTML",
      duration: "30:00",
      videoUrl: "/assets/html-lesson-5.mp4",
      content: `Bài học giới thiệu biểu mẫu nhập liệu trong HTML.

Nội dung chính:
- Thẻ form.
- Các input phổ biến: text, password, email, number.
- Thẻ label và button.
- Thuộc tính placeholder, required.
- Tạo form đăng nhập đơn giản.

Mục tiêu:
- Biết tạo form cơ bản.
- Hiểu cách thu thập dữ liệu từ người dùng.
- Tạo được form đăng nhập hoặc liên hệ.`,
      practice: {
        starterCode: `<!DOCTYPE html>
<html>
  <body>
    <form>
      <!-- Hãy thêm input email và nút Submit -->
    </form>
  </body>
</html>`,
        expectedKeyword: 'type="email"',
        testCases: [
          {
            input: "Thêm ô email và nút gửi",
            expected: "Có input email và button",
          },
        ],
      },
    },
    {
      id: "html-lesson-6",
      title: "Giới thiệu CSS và định dạng giao diện",
      duration: "28:00",
      videoUrl: "/assets/html-lesson-6.mp4",
      content: `Bài học hướng dẫn áp dụng CSS để làm đẹp trang web.

Nội dung chính:
- CSS là gì.
- Cách chèn CSS inline, internal, external.
- Thuộc tính màu sắc, font-size, margin, padding.
- Styling cho tiêu đề, nút bấm và đoạn văn.

Mục tiêu:
- Hiểu vai trò của CSS.
- Biết cách áp dụng CSS vào HTML.
- Làm cho giao diện rõ ràng và đẹp hơn.`,
    },
    {
      id: "html-lesson-7",
      title: "Responsive layout cơ bản",
      duration: "32:00",
      videoUrl: "/assets/html-lesson-7.mp4",
      content: `Bài học giúp học sinh làm quen với giao diện responsive.

Nội dung chính:
- Khái niệm responsive web design.
- Sử dụng meta viewport.
- Flexbox cơ bản.
- Điều chỉnh bố cục theo màn hình.
- Giới thiệu media query.

Mục tiêu:
- Hiểu responsive là gì.
- Tạo bố cục web thích ứng đơn giản.
- Chuẩn bị nền tảng học frontend nâng cao.`,
    },
  ],
},
{
  id: "javascript-101",
  title: "JavaScript Fundamentals",
  slug: "javascript-fundamentals",
  category: "Development",
  price: 52,
  students: 1350,
  lessons: 8,
  duration: "20 giờ",
  level: "Cơ bản đến trung cấp",
  rating: 4.8,
  description:
    "Khóa học JavaScript giúp học sinh nắm vững cú pháp, biến, hàm, điều kiện, vòng lặp và thao tác với DOM.",
  image: "/assets/javascript-course.jpg",
  previewVideo: "/assets/javascript-intro.mp4",
  curriculum: [
    {
      id: "javascript-lesson-1",
      title: "Giới thiệu ngôn ngữ JavaScript",
      duration: "22:00",
      videoUrl: "/assets/javascript-intro.mp4",
      content: `Bài học giới thiệu JavaScript và vai trò của nó trong lập trình web.

Nội dung chính:
- JavaScript là gì.
- Vai trò của JavaScript trong frontend.
- Cách nhúng JavaScript vào HTML.
- Console và công cụ developer tools.
- Viết chương trình JavaScript đầu tiên.

Mục tiêu:
- Hiểu JavaScript dùng để làm gì.
- Biết cách chạy mã JavaScript.
- Làm quen với môi trường lập trình web.`,
    },
    {
      id: "javascript-lesson-2",
      title: "Biến và kiểu dữ liệu trong JavaScript",
      duration: "26:00",
      videoUrl: "/assets/javascript-lesson-2.mp4",
      content: `Bài học giúp học sinh hiểu biến và các kiểu dữ liệu cơ bản trong JavaScript.

Nội dung chính:
- Khai báo biến với var, let, const.
- Kiểu dữ liệu number, string, boolean.
- undefined và null.
- Quy tắc đặt tên biến.
- Sự khác nhau giữa let và const.

Mục tiêu:
- Khai báo biến đúng cú pháp.
- Phân biệt các kiểu dữ liệu cơ bản.
- Dùng biến để lưu và xử lý dữ liệu.`,
      practice: {
        starterCode: `let a = 5;
let b = 7;

// Hãy tạo biến total lưu tổng của a và b
`,
        expectedKeyword: "total=a+b",
        testCases: [
          {
            input: "a = 5, b = 7",
            expected: "12",
          },
          {
            input: "Tạo biến total",
            expected: "total = a + b",
          },
        ],
      },
    },
    {
      id: "javascript-lesson-3",
      title: "Toán tử trong JavaScript",
      duration: "24:00",
      videoUrl: "/assets/javascript-lesson-3.mp4",
      content: `Bài học giới thiệu các toán tử phổ biến trong JavaScript.

Nội dung chính:
- Toán tử số học.
- Toán tử so sánh.
- Toán tử logic.
- Toán tử gán.
- Toán tử ba ngôi.

Mục tiêu:
- Viết biểu thức đúng cú pháp.
- Biết kết hợp toán tử trong điều kiện.
- Vận dụng vào bài toán đơn giản.`,
    },
    {
      id: "javascript-lesson-4",
      title: "Câu lệnh điều kiện trong JavaScript",
      duration: "28:00",
      videoUrl: "/assets/javascript-lesson-4.mp4",
      content: `Bài học giúp học sinh điều khiển luồng chương trình bằng điều kiện.

Nội dung chính:
- if.
- if...else.
- if...else if.
- switch...case.
- So sánh === và ==.

Mục tiêu:
- Viết điều kiện logic chính xác.
- Biết chọn cấu trúc phù hợp.
- Tránh lỗi khi so sánh dữ liệu.`,
      practice: {
        starterCode: `let n = 4;

// Hãy viết câu lệnh if để kiểm tra n là số chẵn
`,
        expectedKeyword: "if(n%2===0)",
        testCases: [
          {
            input: "n = 4",
            expected: "So chan",
          },
        ],
      },
    },
    {
      id: "javascript-lesson-5",
      title: "Vòng lặp trong JavaScript",
      duration: "30:00",
      videoUrl: "/assets/javascript-lesson-5.mp4",
      content: `Bài học hướng dẫn sử dụng vòng lặp để xử lý công việc lặp lại.

Nội dung chính:
- Vòng lặp for.
- while.
- do...while.
- break và continue.
- In dãy số và tính tổng.

Mục tiêu:
- Biết chọn đúng loại vòng lặp.
- Giảm lặp mã nguồn.
- Giải được bài toán lặp cơ bản.`,
    },
    {
      id: "javascript-lesson-6",
      title: "Hàm trong JavaScript",
      duration: "32:00",
      videoUrl: "/assets/javascript-lesson-6.mp4",
      content: `Bài học giúp học sinh hiểu hàm và cách tái sử dụng mã nguồn.

Nội dung chính:
- Khái niệm function.
- Hàm có tham số.
- Giá trị trả về return.
- Function declaration và arrow function.
- Gọi hàm và tái sử dụng logic.

Mục tiêu:
- Tự viết được hàm đơn giản.
- Biết truyền tham số và nhận kết quả.
- Chia nhỏ chương trình thành các phần rõ ràng.`,
      practice: {
        starterCode: `function sum(a, b) {
  // return tong cua a va b
}
`,
        expectedKeyword: "returna+b",
        testCases: [
          {
            input: "sum(2, 3)",
            expected: "5",
          },
          {
            input: "sum(10, 5)",
            expected: "15",
          },
        ],
      },
    },
    {
      id: "javascript-lesson-7",
      title: "Chuỗi và mảng trong JavaScript",
      duration: "29:00",
      videoUrl: "/assets/javascript-lesson-7.mp4",
      content: `Bài học giới thiệu hai kiểu dữ liệu rất quan trọng trong JavaScript.

Nội dung chính:
- String và các thao tác cơ bản.
- Array và cách truy cập phần tử.
- length, push, pop.
- Duyệt mảng với for.
- Kết hợp chuỗi và mảng trong bài toán thực tế.

Mục tiêu:
- Làm việc được với chuỗi và mảng.
- Biết lưu danh sách dữ liệu.
- Xử lý dữ liệu đơn giản trong JS.`,
    },
    {
      id: "javascript-lesson-8",
      title: "DOM cơ bản và sự kiện",
      duration: "35:00",
      videoUrl: "/assets/javascript-lesson-8.mp4",
      content: `Bài học giúp học sinh tương tác với giao diện HTML bằng JavaScript.

Nội dung chính:
- DOM là gì.
- document.getElementById.
- Thay đổi nội dung bằng textContent.
- Bắt sự kiện click.
- Tạo nút bấm thay đổi nội dung trang.

Mục tiêu:
- Hiểu cách JavaScript thao tác với HTML.
- Biết xử lý sự kiện người dùng.
- Tạo tương tác đơn giản trên web.`,
      practice: {
        starterCode: `<button id="btn">Click me</button>
<p id="text">Hello</p>

<script>
  // Hãy viết code để khi click button thì đổi nội dung p thành "Xin chao"
</script>`,
        expectedKeyword: 'document.getElementById("btn")',
        testCases: [
          {
            input: "Click button",
            expected: "Noi dung doi thanh Xin chao",
          },
        ],
      },
    },
  ],
}
];



module.exports = courses;
