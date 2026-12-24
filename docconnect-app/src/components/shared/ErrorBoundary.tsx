import { Component, type ErrorInfo, type ReactNode } from 'react';
import { RotateCw, TriangleAlert } from 'lucide-react';
import { getPrefs } from '../../lib/prefs';

const say = (en: string, bn: string) => (getPrefs().lang === 'bn' ? bn : en);

interface Props { place: string; children: ReactNode }
interface State { error?: Error; place: string }

/** A page that fails to draw shows this in place of a white screen. Moving to
 *  another address, back and forward included, clears it with no reload. */
class ErrorBoundary extends Component<Props, State> {
  state: State = { place: this.props.place };
  static getDerivedStateFromError(error: Error): Partial<State> { return { error }; }
  static getDerivedStateFromProps(props: Props, state: State): State | null {
    return props.place === state.place ? null : { error: undefined, place: props.place };
  }
  componentDidCatch(error: Error, info: ErrorInfo) { console.error('Page failed', error.message, info.componentStack?.split('\n')[1]?.trim()); }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    const isOld = /import|chunk|module/i.test(error.message);
    return (
      <main className="not-found page-transition" role="alert">
        <span className="not-found-icon"><TriangleAlert size={34} aria-hidden="true" /></span>
        <h1>{isOld ? say('This page could not load', 'পাতাটি লোড হয়নি') : say('Something broke on this page', 'এই পাতায় সমস্যা হয়েছে')}</h1>
        <p>{isOld ? say('The connection dropped, or a newer version is out. Load it again to go on.', 'সংযোগ চলে গেছে, অথবা নতুন সংস্করণ এসেছে। আবার লোড করুন।') : say('Your saved records are not affected. Try again, or go back.', 'আপনার সংরক্ষিত তথ্য ঠিক আছে। আবার চেষ্টা করুন, অথবা ফিরে যান।')}</p>
        <div className="not-found-actions">
          <button type="button" className="btn-primary" onClick={() => (isOld ? window.location.reload() : this.setState({ error: undefined }))}><RotateCw size={17} aria-hidden="true" /> {say('Try again', 'আবার চেষ্টা')}</button>
          <button type="button" className="btn-outline-gray" onClick={() => window.history.back()}>{say('Go back', 'ফিরে যান')}</button>
        </div>
      </main>
    );
  }
}

export default ErrorBoundary;
