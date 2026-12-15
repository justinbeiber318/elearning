import AuthLayout from '../../layouts/AuthLayout';
import Input from '../../components/common/ui/Input';
import Button from '../../components/common/ui/Button';

export default function Login() {
  return (
    <AuthLayout>
      <h1 className="text-3xl font-bold mb-8 text-center">Đăng nhập</h1>

      <div className="space-y-4">
        <Input placeholder="Email" />
        <Input type="password" placeholder="Mật khẩu" />

        <Button className="w-full">Đăng nhập</Button>
      </div>
    </AuthLayout>
  );
}

