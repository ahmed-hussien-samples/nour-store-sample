import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
export default function NotFound() {
  return (
    <div className="max-w-xl mx-auto px-4 py-24 text-center space-y-4">
      <p className="text-6xl font-extrabold text-primary">404</p>
      <Button render={<Link to="/" />}>Home</Button>
    </div>
  );
}
