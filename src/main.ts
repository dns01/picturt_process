import { createApp } from 'vue'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import VueViewer from 'v-viewer'
import 'viewerjs/dist/viewer.css'
import App from './App.vue'

const app = createApp(App)

app.use(ElementPlus)
app.use(VueViewer, {
  defaultOptions: {
    toolbar: {
      zoomIn: true,
      zoomOut: true,
      oneToOne: true,
      reset: true,
      prev: true,
      next: true,
      rotateLeft: true,
      rotateRight: true,
    },
    title: false,
    navbar: false,
    tooltip: true,
    movable: true,
    zoomable: true,
    rotatable: true,
    transition: false,
  }
})

app.mount('#app')