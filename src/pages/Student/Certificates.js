import Card from '../../components/common/ui/Card';
import Button from '../../components/common/ui/Button';

export default function Certificates() {
  const certificates = [
    { course: 'Phát triển web', date: 'Tháng 3/2026' },
    { course: 'UI/UX thiết kế', date: 'Tháng 6/2026' },
  ];

  return (
    <div className="space-y-10">
      <div>
        <p className="text-sm text-slate-400">Thành tựu</p>
        <h1 className="text-4xl font-bold text-white">Chứng chỉ</h1>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {certificates.map((c) => (
          <Card key={c.course} className="border border-white/10 bg-white/5 p-6 backdrop-blur-xl">
            <h3 className="text-xl font-semibold text-white">{c.course}</h3>
            <p className="mt-2 text-sm text-slate-400">Hoàn thành lúc {c.date}</p>
            <Button className="mt-5">Tải chứng chỉ về máy</Button>
          </Card>
        ))}
      </div>
    </div>
  );
}

