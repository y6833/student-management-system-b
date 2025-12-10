import Vue from 'vue'
import VueRouter from 'vue-router'
import store from '../store/index.js'
import { setStorage, getToken } from '@/utils/storage'

Vue.use(VueRouter)

const routes = [
  {
    path: '/',
    component: () => import('../views/Manage.vue'),
    redirect: '/login',
    children: [
      {
        path: 'student',
        name: '学生管理',
        component: () => import('../views/UserManagement/Student.vue')
      }, {
        path: 'teacher',
        name: '教师管理',
        component: () => import('../views/UserManagement/Teacher.vue')
      }, {
        path: 'admin',
        name: '管理员管理',
        component: () => import('../views/UserManagement/Admin.vue')
      },
      {
        path: 'scores',
        name: '学生成绩管理',
        component: () => import('../views/TeacherManagement/Scores.vue')
      },
      {
        path: 'scores_grade',
        name: '年级成绩看板',
        component: () => import('../views/TeacherManagement/ScoresGrade.vue')
      },
      {
        path: 'scores_class',
        name: '班级成绩看板',
        component: () => import('../views/TeacherManagement/ScoresClass.vue')
      },
      {
        path: 'scores_student',
        name: '学生成绩看板',
        component: () => import('../views/TeacherManagement/ScoresStudent.vue')
      },
      {
        path: 'examination',
        name: '考试信息管理',
        component: () => import('../views/TeacherManagement/examination.vue')
      }
      , {
        path: 'person',
        name: '个人信息',
        component: () => import('../views/UserManagement/Person.vue')
      }, {
        path: 'home',
        name: '首页',
        component: () => import('../views/Home.vue')
      }, {
        path:'file',
        name:'文件管理',
        component:()=>import('../views/AdminManagement/Files.vue')
      }, {
        path:'class',
        name:'班级管理',
        component:()=>import('../views/AdminManagement/Class.vue')
      }, {
        path:'major',
        name:'专业管理',
        component:()=>import('../views/AdminManagement/Major.vue')
      }, {
        path:'courses',
        name:'课程管理',
        component:()=>import('../views/AdminManagement/Courses.vue')
      },{
        path:'schedules',
        name:'课表管理',
        component:()=>import('../views/AdminManagement/Schedules.vue')
      }, {
        path:'userPermission',
        name:'用户权限管理',
        component:()=>import('../views/AuthorityManagement/UserPermission.vue')
      },{
        path:'chat',
        name:'AI聊天',
        component:()=>import('../views/chat/index.vue')
      },{
        path:'dashboard',
        name:'数据看板',
        component:()=>import('../views/dashboard/index.vue')
      },{
        path:'score_distribution',
        name:'成绩分布分析',
        component:()=>import('../views/ScoreAnalysis/ScoreDistribution.vue')
      },{
        path:'weak_points_analysis',
        name:'薄弱环节分析',
        component:()=>import('../views/LearningDiagnosis/WeakPointsAnalysis.vue')
      },{
        path:'learning_plan_management',
        name:'学习计划管理',
        component:()=>import('../views/LearningSuggestion/LearningPlanManagement.vue')
      },{
        path:'resource_management',
        name:'学习资源管理',
        component:()=>import('../views/LearningResource/ResourceManagement.vue')
      },{
        path:'learning_efficiency_analysis',
        name:'学习效率分析',
        component:()=>import('../views/LearningEfficiency/LearningEfficiencyAnalysis.vue')
      },{
        path:'ai_tutoring_management',
        name:'AI辅导管理',
        component:()=>import('../views/AiTutoring/AiTutoringManagement.vue')
      }, {
        path:'ai_tutoring_detail/:id',
        name:'AiTutoringDetail',
        component:()=>import('../views/AiTutoring/AiTutoringDetail.vue')
      },{
        path:'ai_comment_generation',
        name:'AI学生评语生成',
        component:()=>import('../views/TeacherManagement/AICommentGeneration.vue')
      },{
        path:'ai_question_generation',
        name:'AI智能出题',
        component:()=>import('../views/TeacherManagement/AIQuestionGeneration.vue')
      }, {
        path:'ai_lesson_plan',
        name:'AI教案生成',
        component:()=>import('../views/TeacherManagement/AILessonPlan.vue')
      },{
        path:'ai_learning_path',
        name:'AI学习路径规划',
        component:()=>import('../views/LearningSuggestion/AILearningPath.vue')
      },{
        path:'ai_comprehensive_evaluation',
        name:'AI综合素质评价',
        component:()=>import('../views/ScoreAnalysis/AIComprehensiveEvaluation.vue')
      },{
        path:'ai_courseware_generator',
        name:'AI课件生成',
        component:()=>import('../views/TeacherManagement/AICoursewareGenerator.vue')
      },{
        path:'ai_score_prediction',
        name:'AI成绩预测',
        component:()=>import('../views/ScoreAnalysis/AIScorePrediction.vue')
      }, {
        path:'ai_class_insights',
        name:'AI班级洞察',
        component:()=>import('../views/AdminManagement/AIClassInsights.vue')
      },{
        path:'ai_exam_review',
        name:'AI考前复习建议',
        component:()=>import('../views/LearningSuggestion/AIExamReviewPlan.vue')
      },{
        path:'ai_goal_setting',
        name:'AI学习目标设定',
        component:()=>import('../views/LearningSuggestion/AIGoalSetting.vue')
      },{
        path:'ai_classroom_questions',
        name:'AI课堂互动问题',
        component:()=>import('../views/TeacherManagement/AIClassroomQuestions.vue')
      },{
        path:'ai_grading',
        name:'AI作业批改助手',
        component:()=>import('../views/TeacherManagement/AIGrading.vue')
      },{
        path:'ai_writing_assistant',
        name:'AI写作助手',
        component:()=>import('../views/AiTutoring/AIWritingAssistant.vue')
      }, {
        path:'ai_parent_communication',
        name:'AI家校沟通助手',
        component:()=>import('../views/TeacherManagement/AIParentCommunication.vue')
      },{
        path:'ai_resource_recommend',
        name:'AI学习资源推荐',
        component:()=>import('../views/LearningResource/AIResourceRecommend.vue')
      }

    ]
  }, {
    path: '/login',
    name: 'login',
    component: () => import('../views/Login.vue')
  }, {
    path: '/403',
    name: '403',
    component: () => import('../views/403.vue'),
    meta: {
      title: '没有权限'
    }
  }
]

const router = new VueRouter({
  mode: 'history',
  base: process.env.BASE_URL,
  routes
})

router.beforeEach((to, from, next) => {
  // 设置当前路由名称
  if (to.name) {
    setStorage('currentPathName', to.name)
    store.commit('setPath') //触发store的数据更新
  }

  // 路由守卫：检查登录状态
  const token = getToken()

  // 白名单：不需要登录的页面
  const whiteList = ['/login']

  // 如果已登录，访问登录页则重定向到首页
  if (token && to.path === '/login') {
    next('/home')
    return
  }

  // 如果没有token且不在白名单中，重定向到登录页
  if (!token && !whiteList.includes(to.path)) {
    next('/login')
    return
  }

  // 检查路由权限（如果路由meta中定义了permission）
  if (to.meta && to.meta.permission && token) {
    const { getUser } = require('@/utils/storage')
    const user = getUser()
    const userPermissions = user?.permissions || []

    // 如果用户是超级管理员，直接放行
    if (user?.roleName === 1) {
      next()
      return
    }

    // 检查权限
    const requiredPermission = to.meta.permission
    const hasPermission = Array.isArray(requiredPermission)
      ? requiredPermission.some(p => userPermissions.includes(p))
      : userPermissions.includes(requiredPermission)

    if (!hasPermission) {
      next('/403')
      return
    }
  }

  next() // 放行路由
})

export default router
