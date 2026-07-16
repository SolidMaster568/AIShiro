import '@fontsource/instrument-serif/400.css'
import '@fontsource-variable/archivo/index.css'
import '@fontsource-variable/jetbrains-mono/index.css'

import React from 'react'
import ReactDOM from 'react-dom/client'
import { Provider } from 'react-redux'
import { store } from './store'
import { App } from './App'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </React.StrictMode>,
)
