export default function Profile() {
  return (
    <div className="space-y-10 max-w-xl">
      <div>
        <p className="text-sm text-slate-400">Thông tin cá nhân</p>
        <h1 className="text-4xl font-bold text-white">Hồ sơ</h1>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/5 p-6 space-y-5">
        <div>
          <p className="text-sm text-slate-400">Họ và tên</p>
          <input
            className="mt-2 w-full rounded-lg bg-slate-900 px-4 py-2 text-white outline-none"
            defaultValue="Nguyễn Văn A"
          />
        </div>

        <div>
          <p className="text-sm text-slate-400">Email</p>
          <input
            className="mt-2 w-full rounded-lg bg-slate-900 px-4 py-2 text-white outline-none"
            defaultValue="email@example.com"
          />
        </div>

        <div>
          <p className="text-sm text-slate-400">Mật khẩu</p>
          <input
            type="password"
            className="mt-2 w-full rounded-lg bg-slate-900 px-4 py-2 text-white outline-none"
            defaultValue="password123"
          />
        </div>

        <button className="rounded-lg bg-amber-400 px-5 py-2 text-slate-900 font-medium hover:bg-amber-300">
          Lưu thay đổi
        </button>
      </div>
    </div>
  );
}

