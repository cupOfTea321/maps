
import ReactDOM from 'react-dom/client';
import { configure } from 'mobx';
import App from './App';
import './index.css';

// Настройка MobX
configure({
    enforceActions: 'never',
    computedRequiresReaction: false,
    reactionRequiresObservable: false,
    observableRequiresReaction: false,
    disableErrorBoundaries: false,
});

ReactDOM.createRoot(document.getElementById('root')!).render(
    <App />
); 