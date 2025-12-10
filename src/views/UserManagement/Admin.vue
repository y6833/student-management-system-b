<template>
  <div class="page-container">
    <div class="search-container">
      <div class="search-form">
        <!-- 搜索条件选择 -->
        <div class="search-conditions">
          <!-- 原有的el-checkbox-group -->
          <el-checkbox-group
            v-model="checkedsearchs"
            @change="handlecheckedsearchsChange"
            :max="3"
            :min="1"
          >
            <el-checkbox
              v-for="search in searchs"
              :label="search"
              :key="search"
            />
          </el-checkbox-group>
        </div>

        <!-- 搜索表单 -->
        <div class="search-inputs">
          <!-- 原有的搜索输入框 -->
          <div
            v-for="(check, index) in checkedsearchs"
            :key="index"
            style="margin-right: 5px"
          >
            <div v-if="check === searchs[2]" style="padding: 8px 10px">
              <el-radio v-model="searchContent[index]" label="男">男</el-radio>
              <el-radio v-model="searchContent[index]" label="女">女</el-radio>
            </div>

            <div class="block" v-else-if="check === searchs[3]">
              <el-date-picker
                v-model="searchContent[index]"
                type="date"
                placeholder="请选择出生日期"
              />
            </div>
            <el-input
              v-else
              v-model="searchContent[index]"
              :placeholder="check"
              suffix-icon="el-icon-search"
            />
          </div>
        </div>

        <!-- 搜索按钮组 -->
        <div class="search-buttons">
          <!-- 原有的搜索和重置按钮 -->
          <el-button
            type="primary"
            style="margin-left: 5px"
            @click="handleSearch"
            :disabled="!authority.includes(4)"
          >搜索</el-button
          >
          <el-button type="warning" @click="reset">重置</el-button>

        </div>
      </div>

      <!-- 功能按钮组 -->
      <div class="function-buttons">
        <!-- 原有的新增、删除、导入、导出按钮 -->
        <el-button
          type="primary"
          @click="addAdminFunc"
          :disabled="!authority.includes(1)"
        >新增 <i class="el-icon-circle-plus-outline"></i
        ></el-button>
        <el-popconfirm
          style="margin: 0 10px"
          confirm-button-text="确定"
          cancel-button-text="再想想"
          icon="el-icon-info"
          icon-color="red"
          title="确定删除吗？"
          @confirm="batchDeletion"
        >
          <el-button
            type="danger"
            slot="reference"
            :disabled="!authority.includes(2)"
          >批量删除 <i class="el-icon-remove-outline"></i
          ></el-button>
        </el-popconfirm>

        <el-upload
          action="http://localhost:9001/sms/admin/admin/import"
          style="display: inline-block"
          :show-file-list="false"
          accept=".xlsx"
          :on-success="handExcelleImportSuccess"
          :on-error="handleExcelleImportError"
        >
          <el-button
            type="primary"
            style="margin-right: 5px"
            :disabled="!authority.includes(5)"
          >导入 <i class="el-icon-upload"></i
          ></el-button>
        </el-upload>

        <el-button
          type="primary"
          @click="exportBtn"
          :disabled="!authority.includes(6)"
        >导出 <i class="el-icon-download"></i
        ></el-button>
      </div>
    </div>

    <!-- 表格内容 -->
    <div class="content-container">
      <!-- 空状态 -->
      <EmptyState
        v-if="tableData.length === 0 && !loading"
        description="暂无管理员数据，试试调整搜索条件或添加新管理员"
        :show-reset="true"
        @reset="reset"
      />

      <!-- 原有的el-table等内容 -->
      <el-row v-else :gutter="20" v-loading="loading">
        <el-col
          :xs="24"
          :sm="12"
          :md="8"
          :lg="6"
          :xl="4"
          v-for="item in tableData"
          :key="item.id"
          style="margin-bottom: 20px"
        >
          <el-card :body-style="{ padding: '0px' }" shadow="hover" class="admin-card">
            <el-checkbox
              id="myCheckbox"
              v-model="selectedId"
              :label="item.id"
              multiple
              style="position: absolute; top: -3px"
            >
              <label for="myCheckbox" style="display: none"></label>
            </el-checkbox>
            <el-image
              class="teaAvatar"
              :src="item.avatar || defaultAvatar"
              :preview-src-list="[item.avatar || defaultAvatar]"
              fit="fill"
            />
            <!-- <img :src="item.avatar || defaultAvatar" class="teaAvatar" /> -->
            <div style="padding: 14px; position: relative">
              <p>姓名：{{ item.name }}</p>
              <p>性别：{{ item.gender }}</p>
              <p>年龄：{{ age(item.birthday) }}</p>
              <p>管理员ID：{{ item.id }}</p>
              <p>
                激活：
                <el-switch
                  v-model="item.activation"
                  active-color="#13ce66"
                  inactive-color="#ff4949"
                  active-value="true"
                  inactive-value="false"
                  @change="handleSwitchChange(item)"
                />
              </p>
              <div class="bottom_clearfix">
                <el-button
                  type="primary"
                  icon="el-icon-edit"
                  circle
                  @click="updataAdminfunc(item)"
                  :disabled="!authority.includes(3)"
                />
                <el-popconfirm
                  style="margin: 0 0 0 5px"
                  confirm-button-text="确定"
                  cancel-button-text="再想想"
                  icon="el-icon-info"
                  icon-color="red"
                  title="确定删除吗？"
                  @confirm="delAdmin(item.id)"
                >
                  <el-button
                    type="danger"
                    slot="reference"
                    icon="el-icon-delete"
                    circle
                    :disabled="!authority.includes(2)"
                  />
                </el-popconfirm>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
      <div style="padding: 10px 0">
        <el-pagination
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :current-page="pageNum"
          :page-sizes="[5, 10, 15, 20]"
          :page-size="pageSize"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
        />
      </div>
    </div>

    <!-- 对话框保持不变 -->
    <!-- 新增表单 -->

    <el-dialog title="新增管理员" :visible.sync="addAdmin">
      <el-form ref="adminform" :model="adminform" label-width="80px">
        <el-form-item label="教职工号">
          <el-input
            v-model="adminform.id"
            placeholder="请输入管理员ID"
          />
        </el-form-item>

        <el-form-item label="用户密码">
          <el-input
            v-model="adminform.password"
            placeholder="请输入密码"
          />
        </el-form-item>

        <el-form-item label="激活">
          <el-switch v-model="activationIn"/>
        </el-form-item>

        <el-form-item label="姓名">
          <el-input
            v-model="adminform.name"
            placeholder="请输入姓名"
          />
        </el-form-item>

        <el-form-item label="性别">
          <el-radio-group v-model="adminform.gender">
            <el-radio label="男"/>
            <el-radio label="女"/>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="出生日期">
          <el-col :span="11">
            <el-date-picker
              type="date"
              placeholder="选择日期"
              v-model="adminform.birthday"
              style="width: 100%"
            />
          </el-col>
        </el-form-item>

        <el-form-item
          prop="email"
          label="邮箱"
          :rules="[
            { required: true, message: '请输入邮箱地址', trigger: 'blur' },
            {
              type: 'email',
              message: '请输入正确的邮箱地址',
              trigger: ['blur', 'change'],
            },
          ]"
        >
          <el-input
            v-model="adminform.email"
            placeholder="请输入邮箱"
          />
        </el-form-item>

        <el-form-item label="手机号" prop="phone">
          <el-input
            v-model="adminform.phone"
            placeholder="请输入手机号"
          />
        </el-form-item>
        <!-- 地址 -->
        <el-form-item label="地址">
          <el-input
            v-model="adminform.address"
            placeholder="请输入地址"
          />
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="addAdminsubmitoff">取 消</el-button>
        <el-button type="primary" @click="addAdminsubmit">确 定</el-button>
      </div>
    </el-dialog>

    <!-- 修改管理员信息 -->
    <el-dialog title="修改管理员信息" :visible.sync="updataAdmin">
      <el-form ref="adminform" :model="adminform" label-width="80px">
        <el-form-item label="管理员ID">
          <el-input
            v-model="adminform.id"
            placeholder="请输入职工号"
            :disabled="true"
          />
        </el-form-item>

        <el-form-item label="用户密码">
          <el-input
            v-model="adminform.password"
            placeholder="请输入密码"
            type="password"
            v-model.lazy="adminform.password"
          />
        </el-form-item>

        <el-form-item label="激活">
          <el-switch v-model="activationIn"/>
        </el-form-item>

        <el-form-item label="姓名">
          <el-input
            v-model="adminform.name"
            placeholder="请输入姓名"
          />
        </el-form-item>

        <el-form-item label="性别">
          <el-radio-group v-model="adminform.gender">
            <el-radio label="男"/>
            <el-radio label="女"/>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="出生日期">
          <el-col :span="11">
            <el-date-picker
              type="date"
              placeholder="选择日期"
              v-model="adminform.birthday"
              style="width: 100%"
            />
          </el-col>
        </el-form-item>

        <el-form-item
          prop="email"
          label="邮箱"
          :rules="[
            { required: true, message: '请输入邮箱地址', trigger: 'blur' },
            {
              type: 'email',
              message: '请输入正确的邮箱地址',
              trigger: ['blur', 'change'],
            },
          ]"
        >
          <el-input
            v-model="adminform.email"
            placeholder="请输入邮箱"
          />
        </el-form-item>

        <el-form-item label="手机号" prop="phone">
          <el-input
            v-model="adminform.phone"
            placeholder="请输入手机号"
          />
        </el-form-item>

        <!-- 地址 -->
        <el-form-item label="地址">
          <el-input
            v-model="adminform.address"
            placeholder="请输入地址"
          />
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="updataAdminsubmitoff">取 消</el-button>
        <el-button type="primary" @click="updataAdminsubmit">确 定</el-button>
      </div>
    </el-dialog>
  </div>
</template>
<script>
  import { formatDate, addTime } from '@/utils/dateUtils'
  import { getAdminPage, saveAdmin, removeAdmin, updataAdmin } from '@/api/admin'
  import {
    getUser,
    updateIsActivate,
    addUser,
    removeUser,
    updataUser
  } from '@/api/user'
  import {
    getClassList,
    getGradeList,
    getClassListBygradeId,
    getMajorByclassId,
    getGradeByclassId
  } from '@/api/class'
  import { getUserPermission } from '@/api/userpermission'
  import EmptyState from '@/components/EmptyState'

  export default {
    name: 'Admin',
    components: {
      EmptyState
    },
    data() {
      const searchOptions = [
        '管理员ID',
        '姓名',
        '性别',
        '出生日期',
        '邮箱',
        '手机号',
        '地址'
      ]
      return {
        loading: false,
        defaultAvatar:
          'http://localhost:9001/sms/file/9df4588dcb844f63b657dd6b95f9379a.jpg',
        tableData: [],
        total: 0,
        pageNum: 1,
        pageSize: 5,
        checkedsearchs: ['管理员ID'], //选择的条件
        searchs: searchOptions,
        searchContent: [], //输入的条件
        searchString: '',
        addAdmin: false, //新增管理员弹框
        updataAdmin: false, //修改管理员弹窗
        activationIn: false, //激活
        selectedId: [], //选中的列表id
        adminform: {
          id: '',
          password: '',
          activation: 0,
          name: '',
          gender: '',
          birthday: '',
          email: '',
          phone: '',
          address: ''
        },
        userform: {
          username: '',
          password: '',
          activation: 0,
          roleId: '',
          roleName: 0,
          avatar: ''
        },
        authority: [] //权限
      }
    },
    created() {
      //请求分页查询数据
      this.load()
      //请求班级、年级、专业等数据
      this.getsomeList()
      //获取权限
      this.getauthority()
    },
    methods: {
      // 获取用户数据
      async load() {
        this.loading = true
        this.tableData = []
        //请求分页查询数据
        const params = {
          pageNum: this.pageNum,
          pageSize: this.pageSize,
          searchString: this.searchString
        }
        try {
          const res = await getAdminPage(params)
          if (res.code == 200) {
            this.tableData = res.data.records
            this.total = res.data.total
            this.tableData.forEach((item) => {
              this.getactive(item)
            })
          }
        } catch (error) {
          this.$message.error('获取数据失败')
        } finally {
          this.loading = false
        }
      },
      //获取权限列表
      async getauthority() {
        const { getUser } = require('@/utils/storage')
        const user = getUser()
        //获取权限列表
        const props = {
          roleId: user.roleId
        }
        const res = await getUserPermission(props)
        if (res.code == 200) {
          this.authority = res.data
        }
      },
      //获取用户的激活状态
      async getactive(item) {
        //获取用户信息
        const params = {
          id: item.id
        }
        const res = await getUser(params)
        if (res.code == 200) {
          item.activation = res.data.activation == 1 ? 'true' : 'false'
          item.avatar = res.data.avatar
        }
      },
      //通过生日获得年龄
      age(birthday) {
        const birthDate = new Date(birthday)
        const currentDate = new Date()
        const age = currentDate.getFullYear() - birthDate.getFullYear()
        const monthDifference = currentDate.getMonth() - birthDate.getMonth()
        if (
          monthDifference < 0 ||
          (monthDifference === 0 && currentDate.getDate() < birthDate.getDate())
        ) {
          return age - 1
        }
        return age
      },

      //修改用户的激活状态
      async handleSwitchChange(row) {
        const params = {
          roleId: row.id,
          isActivate: row.activation == 'true' ? 1 : 0
        }
        const res = await updateIsActivate(params)
        if (res.code == 200) {
          if (res.data) {
            this.$message.success('修改成功')
          } else {
            this.$message.error('修改失败')
          }
        }
      },
      // 获取班级、年级、专业等数据
      async getsomeList() {
        const res1 = await getClassList()
        const res2 = await getGradeList()
        if (res1.code == 200) {
          this.classIds = res1.data
        }
        if (res2.code == 200) {
          this.grades = res2.data
        }
      },
      handExcelleImportSuccess() {
        this.$message.success('导入成功')
        this.load()
      },
      handleExcelleImportError() {
        this.$message.error('导入失败')
        this.load()
      },
      //导入接口
      // importBtn(){
      //   console.log("导入");
      // },
      //导出接口
      exportBtn() {
        // console.log("导出");
        window.open('http://localhost:9001/sms/admin/admin/export')
      },
      reset() {
        this.handlecheckedsearchsChange()
        this.handleSearch()
      },
      handleSizeChange(pageSize) {
        this.pageSize = pageSize
        this.load()
      },
      handleCurrentChange(pageNum) {
        this.pageNum = pageNum
        this.load()
      },

      selectCondition(condition) {
        this.searchCondition = condition
      },

      handlecheckedsearchsChange() {
        this.searchContent = []
      },

      //批量删除
      batchDeletion() {
        this.selectedId.forEach((id) => {
          this.delAdmin(id)
        })
      },
      //选择年级
      async choiceGradeFunc() {
        const params = {
          gradeId: this.adminform.grade
        }
        const res = await getClassListBygradeId(params)
        if (res.code == 200) {
          this.classIds = res.data
        }
      },

      //选择班级
      async choiceClassFunc() {
        //获得专业
        const params = {
          classId: this.adminform.classId
        }
        const res1 = await getMajorByclassId(params)
        const res2 = await getGradeByclassId(params)
        if (res1.code == 200) {
          this.majors = res1.data
        }
        //获得班级
        if (res2.code == 200) {
          this.grades = res2.data
        }
      },

      //选择专业
      addAdminFunc() {
        this.adminform = {}
        //调用接口获得年级、班级、专业列表
        this.getsomeList()

        this.addAdmin = true
      },
      addAdminsubmitoff() {
        this.adminform = {}
        this.userform = {}
        this.addAdmin = false
        this.load()
      },
      async addAdminsubmit() {
        //调用接口提交表单数据
        this.adminform.activation = this.activationIn == true ? 1 : 0
        this.userform.username = this.adminform.id
        this.userform.password = this.adminform.password
        this.userform.activation = this.adminform.activation
        this.userform.roleId = this.adminform.id
        this.userform.roleName = 2
        this.adminform.birthday = formatDate(addTime(this.adminform.birthday, 1, 'day'), 'YYYY-MM-DD')

        //添加管理员
        const res = await saveAdmin(this.adminform)
        if (res.code == 200) {
          const res1 = await addUser(this.userform)
          if (res1.code == 200) {
            this.$message.success('添加成功')
          } else {
            this.$message.error('添加失败')
          }
          this.adminform = {}
          this.userform = {}
          this.addAdmin = false
          this.load()
        }
      },
      //删除管理员
      async delAdmin(id) {
        // 调用删除接口，传入id参数
        const res = await removeAdmin(id)
        if (res.code == 200) {
          const res1 = await removeUser(id)
          if (res1.code == 200) {
            this.$message.success('删除成功')
          } else {
            this.$message.error('删除失败')
          }
        }
        this.load()
      },
      async updataAdminfunc(row) {
        //获取用户信息
        const params = {
          id: row.id
        }
        const res = await getUser(params)
        if (res.code == 200) {
          this.adminform = row
          this.adminform.id = res.data.username
          this.adminform.password = res.data.password
          this.adminform.activation = res.data.activation
          this.activationIn = this.adminform.activation == 1 ? true : false
          this.adminform.id = res.data.roleId
          this.userform.roleName = res.data.roleName
        }
        //获取激活信息
        this.getactive(row)

        this.updataAdmin = true
      },
      updataAdminsubmitoff() {
        this.adminform = {}
        this.userform = {}
        this.updataAdmin = false
        this.load()
      },
      async updataAdminsubmit() {
        this.adminform.activation = this.activationIn == true ? 1 : 0
        this.userform.username = this.adminform.id
        this.userform.password = this.adminform.password
        this.userform.activation = this.adminform.activation
        this.userform.roleId = this.adminform.id
        this.userform.roleName = 2
        this.adminform.birthday = formatDate(addTime(this.adminform.birthday, 1, 'day'), 'YYYY-MM-DD')
        const res = await updataAdmin(this.adminform)
        if (res.code == 200) {
          const res1 = await updataUser(this.userform)
          if (res1.code == 200) {
            this.$message.success('修改成功')
          } else {
            this.$message.error('修改失败')
          }
          this.updataAdminsubmitoff()
        }
        this.updataAdmin = false
      },
      handleSearch() {
        this.searchString = ''
        for (let index = 0; index < this.checkedsearchs.length; index++) {
          switch (this.checkedsearchs[index]) {
          case this.searchs[0]:
            this.searchString +=
              this.searchContent[index] === undefined
                ? ''
                : '&id=' + this.searchContent[index]
            break
          case this.searchs[1]:
            this.searchString +=
              this.searchContent[index] === undefined
                ? ''
                : '&name=' + this.searchContent[index]
            break
          case this.searchs[2]:
            this.searchString +=
              this.searchContent[index] === undefined
                ? ''
                : '&gender=' + this.searchContent[index]
            break
          case this.searchs[3]:
            this.searchString +=
              this.searchContent[index] === undefined
                ? ''
                : '&birthday=' + this.searchContent[index]
            break
          case this.searchs[4]:
            this.searchString +=
              this.searchContent[index] === undefined
                ? ''
                : '&grade=' + this.searchContent[index]
            break
          case this.searchs[5]:
            this.searchString +=
              this.searchContent[index] === undefined
                ? ''
                : '&class_id=' + this.searchContent[index]
            break
          case this.searchs[6]:
            this.searchString +=
              this.searchContent[index] === undefined
                ? ''
                : '&email=' + this.searchContent[index]
            break
          case this.searchs[7]:
            this.searchString +=
              this.searchContent[index] === undefined
                ? ''
                : '&phone=' + this.searchContent[index]
            break
          case this.searchs[8]:
            this.searchString +=
              this.searchContent[index] === undefined
                ? ''
                : '&address=' + this.searchContent[index]
            break
          }
        }
        this.load()
      }
    }
  }
</script>

<style lang="scss" scoped>
@import '@/styles/variables.scss';
@import '@/styles/mixins.scss';

.bottom_clearfix {
  @include flex-between;
  position: absolute;
  bottom: 0;
  right: 0;
  padding: $spacing-md;
}

.teaAvatar {
  width: 100%;
  height: 200px;
  object-fit: cover;
}

.page-container {
  @include page-container;
}

.search-container {
  @include search-container;
  background: linear-gradient(135deg, $bg-color 0%, $bg-page 100%);
  transition: all $transition-base $ease-out;

  &:hover {
    box-shadow: $shadow-lg;
    transform: translateY(-2px);
  }

  @include mobile {
    padding: $spacing-md;
  }
}

.search-form {
  @include flex-column;
  gap: $spacing-lg;
}

.search-conditions {
  border-bottom: 2px dashed $border-lighter;
  padding-bottom: $spacing-lg;
}

.search-inputs {
  display: flex;
  flex-wrap: wrap;
  gap: $spacing-md;

  @include mobile {
    flex-direction: column;
    gap: $spacing-sm;
  }
}

.search-item {
  flex: 1;
  min-width: 200px;
  max-width: 300px;

  @include mobile {
    min-width: 100%;
    max-width: 100%;
  }
}

.search-buttons {
  @include flex-between;
  gap: $spacing-sm;
  flex-wrap: wrap;

  @include mobile {
    flex-direction: column;
    width: 100%;

    .el-button {
      width: 100%;
    }
  }
}

.function-buttons {
  display: flex;
  gap: $spacing-md;
  margin-top: $spacing-lg;
  padding-top: $spacing-lg;
  border-top: 1px solid $border-light;
  flex-wrap: wrap;

  @include mobile {
    flex-direction: column;
    gap: $spacing-sm;

    .el-button {
      width: 100%;
      margin: 0 !important;
    }
  }
}

.content-container {
  min-height: 400px;
}

.admin-card {
  @include card-base;
  @include card-hover;
  transition: all $transition-base $ease-out;
  height: 100%;

  .teaAvatar {
    width: 100%;
    height: 200px;
    object-fit: cover;

    @include mobile {
      height: 180px;
    }
  }

  .bottom_clearfix {
    @include flex-between;
    margin-top: $spacing-md;
    position: relative;
  }
}

/* Element UI 组件样式覆盖 */
.el-button {
  @include button-base;

  &:not(.el-button--text) {
    box-shadow: $shadow-sm;

    &:hover {
      box-shadow: $shadow-md;
    }
  }
}

.el-button--primary {
  background: linear-gradient(135deg, $primary-color 0%, $primary-dark 100%);
  border: none;

  &:hover {
    background: linear-gradient(135deg, $primary-light 0%, $primary-color 100%);
  }
}

.el-button--danger {
  background: linear-gradient(135deg, $danger-color 0%, darken($danger-color, 10%) 100%);
  border: none;

  &:hover {
    background: linear-gradient(135deg, lighten($danger-color, 5%) 0%, $danger-color 100%);
  }
}

.el-button--success {
  background: linear-gradient(135deg, $success-color 0%, darken($success-color, 10%) 100%);
  border: none;

  &:hover {
    background: linear-gradient(135deg, lighten($success-color, 5%) 0%, $success-color 100%);
  }
}

.el-button--warning {
  background: linear-gradient(135deg, $warning-color 0%, darken($warning-color, 10%) 100%);
  border: none;

  &:hover {
    background: linear-gradient(135deg, lighten($warning-color, 5%) 0%, $warning-color 100%);
  }
}

.el-table {
  @include table-base;
  margin-top: $spacing-lg;
}

.el-dialog {
  border-radius: $border-radius-xl;
  overflow: hidden;
  box-shadow: $shadow-xl;

  .el-dialog__header {
    background: linear-gradient(135deg, $primary-color 0%, $primary-dark 100%);
    padding: $spacing-lg;
    margin: 0;

    .el-dialog__title {
      color: white;
      font-weight: $font-weight-bold;
    }

    .el-dialog__headerbtn {
      top: $spacing-lg;

      .el-dialog__close {
        color: white;
      }
    }
  }

  .el-dialog__body {
    padding: $spacing-xl;
  }
}

.el-form-item {
  margin-bottom: $spacing-lg;

  .el-form-item__label {
    font-weight: $font-weight-medium;
  }

  .el-form-item__content {
    .el-input__inner {
      @include input-base;
    }
  }
}

/* 动画效果 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter,
.fade-leave-to {
  opacity: 0;
}

.slide-fade-enter-active {
  transition: all 0.3s ease;
}

.slide-fade-leave-active {
  transition: all 0.3s cubic-bezier(1, 0.5, 0.8, 1);
}

.slide-fade-enter,
.slide-fade-leave-to {
  transform: translateX(10px);
  opacity: 0;
}
</style>
