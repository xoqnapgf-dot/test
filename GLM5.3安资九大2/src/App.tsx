import ErrorBoundary from './components/ErrorBoundary';
import Reader from './components/Reader';

export default function App() {
  return (
    <ErrorBoundary label="页面">
      <Reader />
    </ErrorBoundary>
  );
}
