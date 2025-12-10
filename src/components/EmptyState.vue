<template>
  <div class="empty-state">
    <el-empty
      :description="description"
      :image-size="imageSize"
      :image="image">
      <slot>
        <el-button
          v-if="showReset"
          type="primary"
          @click="handleReset">
          {{ resetText }}
        </el-button>
      </slot>
    </el-empty>
  </div>
</template>

<script>
  export default {
    name: 'EmptyState',
    props: {
      // 描述文字
      description: {
        type: String,
        default: '暂无数据'
      },
      // 图片尺寸
      imageSize: {
        type: Number,
        default: 120
      },
      // 自定义图片
      image: {
        type: String,
        default: ''
      },
      // 是否显示重置按钮
      showReset: {
        type: Boolean,
        default: false
      },
      // 重置按钮文字
      resetText: {
        type: String,
        default: '重置搜索条件'
      }
    },
    methods: {
      handleReset() {
        this.$emit('reset')
      }
    }
  }
</script>

<style scoped lang="scss">
.empty-state {
  padding: 60px 20px;
  text-align: center;
}
</style>

