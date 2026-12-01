import { getValidIdToken, refreshSession } from '@/app/auth/cognito-auth'
import { tokenStorage } from '@/app/auth/token-storage'
import { environments } from '@/utils/env/enviroments'
import { STAGE } from '@/utils/enums/stage'
import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios'

// baseURL termina com '/' (o SSM da API já publica assim); as rotas são relativas: 'projects', 'logs'
export const api = axios.create({
  baseURL: environments.apiUrl,
  headers: {
    'Content-Type': 'application/json'
  }
})

api.interceptors.request.use(async (config) => {
  const idToken = await getValidIdToken()
  // o CognitoUserPoolsAuthorizer do API Gateway espera o ID token no Authorization (sem "Bearer")
  if (idToken) config.headers.Authorization = idToken
  return config
})

type RetriableConfig = InternalAxiosRequestConfig & { _retry?: boolean }

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const config = error.config as RetriableConfig | undefined

    // 401 = token recusado: tenta renovar uma vez; sem sucesso, volta para o login
    if (error.response?.status === 401 && config && !config._retry) {
      config._retry = true
      const idToken = await refreshSession()
      if (idToken) {
        config.headers.Authorization = idToken
        return api.request(config)
      }
    }

    if (error.response?.status === 401 && environments.stage !== STAGE.TEST) {
      tokenStorage.clear()
      window.location.replace('/login')
    }

    console.log(`Intercepted error: ${error.message}`)
    return Promise.reject(error)
  }
)
