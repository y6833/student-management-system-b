import request from '@/utils/request'

//登录
export function loginInfo(data) {
  return request({
    'url': '/admin/user/login',
    'method': 'POST',
    data
  })
}

//刷新token
export function refreshToken(refreshToken) {
  return request({
    'url': '/admin/user/refresh',
    'method': 'POST',
    data: { refreshToken }
  })
}
