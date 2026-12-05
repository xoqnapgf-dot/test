import { Component, type ReactNode } from 'react';

interface Props { children: ReactNode; label?: string }
interface State { error: Error | null }

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };
  static getDerivedStateFromError(error: Error): State { return { error }; }
  render() {
    if (this.state.error) {
      return (
        <div className="plate interactive" role="alert">
          <div className="plate-head"><span className="ttl">这一块没能显示出来</span></div>
          <p className="plate-note">{this.props.label ?? '这个图或交互'}加载时出了问题，正文不受影响。</p>
          <button className="btn" onClick={() => this.setState({ error: null })}>再试一次</button>
        </div>
      );
    }
    return this.props.children;
  }
}
