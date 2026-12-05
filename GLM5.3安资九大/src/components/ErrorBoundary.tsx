import { Component, type ReactNode } from "react";

interface Props {
  label?: string;
  fallback: ReactNode;
  children: ReactNode;
}
interface State {
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };
  static getDerivedStateFromError(error: Error): State {
    return { error };
  }
  componentDidCatch(error: Error) {
    console.error(error);
  }
  render() {
    if (this.state.error) {
      return (
        <div className="fallback" role="status">
          {this.props.label ? <b>{this.props.label}</b> : null}
          {this.props.fallback}
        </div>
      );
    }
    return this.props.children;
  }
}
