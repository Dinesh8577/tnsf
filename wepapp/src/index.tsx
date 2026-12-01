import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { Provider } from 'react-redux';
import 'react-toastify/dist/ReactToastify.css';
import store from './store/store';
import './assets/style.css';


const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);
root.render(
    <React.StrictMode>
        <Provider store={store} >
            <App />
        </Provider>
 
  </React.StrictMode>
);


