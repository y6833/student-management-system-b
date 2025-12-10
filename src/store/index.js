import Vue from 'vue'
import Vuex from 'vuex'
import { getStorage } from '@/utils/storage'

Vue.use(Vuex)

const store = new Vuex.Store({
  state: {
    currentPathName: '',
    user: null
  },
  mutations: {
    setPath(state) {
      state.currentPathName = getStorage('currentPathName', '')
    },
    setUser(state, user) {
      state.user = user
    },
    clearUser(state) {
      state.user = null
    }
  },
  getters: {
    isLoggedIn: (state) => {
      return !!state.user || !!getStorage('user', null)
    },
    currentUser: (state) => {
      if (state.user) {
        return state.user
      }
      return getStorage('user', null)
    }
  },
  actions: {
    // 初始化用户信息
    initUser({ commit }) {
      const user = getStorage('user', null)
      if (user) {
        commit('setUser', user)
      }
    },
    // 登出
    logout({ commit }) {
      commit('clearUser')
      const { clearUser } = require('@/utils/storage')
      const { clearToken } = require('@/utils/tokenManager')
      clearUser()
      clearToken()
    }
  }
})

export default store
