import Loader from './Loader';

function LoaderPage() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <Loader label="Preparing dashboard..." />
    </div>
  );
}

export default LoaderPage;
