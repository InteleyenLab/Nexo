import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { registerNexoWebMCP } from './webmcp';

registerNexoWebMCP();

createRoot(document.getElementById('root')!).render(<App />);

