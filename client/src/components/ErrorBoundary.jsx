import { Component } from 'react';
import { ShieldAlert, RefreshCw } from 'lucide-react';
import { Button } from './Button.jsx';
import { Card } from './Card.jsx';

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({ error, errorInfo });
    console.error("Uncaught error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-ink flex items-center justify-center p-6">
          <Card className="max-w-2xl w-full border-accent/30 bg-surface/50 shadow-2xl">
            <div className="flex flex-col items-center text-center space-y-6 py-6">
              <div className="w-20 h-20 rounded-full bg-accent/10 flex items-center justify-center text-accent">
                <ShieldAlert size={40} />
              </div>
              
              <div>
                <h1 className="text-2xl font-bold text-primary mb-2">System Failure Detected</h1>
                <p className="text-secondary text-sm">
                  An unexpected exception caused the application to crash. This event has been logged locally.
                </p>
              </div>

              {this.state.error && (
                <div className="w-full bg-panel border border-line rounded-lg p-4 text-left overflow-auto max-h-64 custom-scrollbar">
                  <p className="font-mono text-accent text-xs font-bold mb-2">{this.state.error.toString()}</p>
                  <pre className="text-[10px] text-secondary font-mono whitespace-pre-wrap">
                    {this.state.errorInfo?.componentStack}
                  </pre>
                </div>
              )}

              <div className="flex gap-4 pt-4">
                <Button onClick={() => window.location.reload()} className="shadow-glow">
                  <RefreshCw size={16} /> Restart Application
                </Button>
                <Button variant="secondary" onClick={() => window.location.href = '/'}>
                  Return to Dashboard
                </Button>
              </div>
            </div>
          </Card>
        </div>
      );
    }

    return this.props.children;
  }
}
