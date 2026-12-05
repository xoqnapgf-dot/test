import { Component, type ReactNode } from "react";

interface State {
  error: Error | null;
}

/** 渲染失败时露出 #boot 里的完整正文，避免白屏 */
export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch() {
    document.documentElement.removeAttribute("data-app");
  }

  render() {
    if (this.state.error) return null;
    return this.props.children;
  }
}
