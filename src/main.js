import Vue from 'vue'
import App from './App.vue'
import router from './router'
import ElementUI from 'element-ui'
import 'element-ui/lib/theme-chalk/index.css'
import './assets/gloable.css'
import './styles/variables.scss'
import request from './utils/request'
import store from './store'

import VueCarousel from 'vue-carousel'
import permissionDirective from '@/directives/permission'

Vue.config.productionTip = false
Vue.use(VueCarousel)
Vue.use(ElementUI)

// 注册权限指令
Vue.directive('permission', permissionDirective)

Vue.prototype.request = request

new Vue({
  router,
  store,
  render: h => h(App)
}).$mount('#app')
