<template>
  <div class="skeleton-wrapper">
    <div
      v-for="cardIndex in cardCount"
      :key="cardIndex"
      class="skeleton-card"
    >
      <div class="skeleton-header" v-if="showHeader">
        <div v-if="showAvatar" class="skeleton-avatar"></div>
        <div class="skeleton-title" :style="{ width: titleWidth }"></div>
      </div>
      <div class="skeleton-body">
        <div
          v-for="lineIndex in lineCount"
          :key="`${cardIndex}-${lineIndex}`"
          class="skeleton-line"
          :style="{ width: getLineWidth(lineIndex) }"
        ></div>
      </div>
    </div>
  </div>
</template>

<script>
  export default {
    name: 'SkeletonLoader',
    props: {
      cardCount: {
        type: Number,
        default: 3
      },
      lineCount: {
        type: Number,
        default: 3
      },
      showHeader: {
        type: Boolean,
        default: true
      },
      showAvatar: {
        type: Boolean,
        default: true
      },
      titleWidth: {
        type: String,
        default: '40%'
      }
    },
    methods: {
      getLineWidth(index) {
        // 第一行宽一些，后续随机缩短，增加自然感
        if (index === 1) return '90%'
        if (index === this.lineCount) return '50%'
        const widths = ['70%', '60%', '80%']
        return widths[(index - 2) % widths.length]
      }
    }
  }
</script>

<style scoped>
.skeleton-wrapper {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
}

.skeleton-card {
  background: #fff;
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
}

.skeleton-header {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
}

.skeleton-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: linear-gradient(90deg, #f2f2f2 25%, #e6e6e6 37%, #f2f2f2 63%);
  margin-right: 12px;
  animation: shimmer 1.4s ease infinite;
}

.skeleton-title {
  height: 14px;
  border-radius: 4px;
  background: linear-gradient(90deg, #f2f2f2 25%, #e6e6e6 37%, #f2f2f2 63%);
  animation: shimmer 1.4s ease infinite;
}

.skeleton-line {
  height: 12px;
  border-radius: 4px;
  margin-bottom: 10px;
  background: linear-gradient(90deg, #f2f2f2 25%, #e6e6e6 37%, #f2f2f2 63%);
  animation: shimmer 1.4s ease infinite;
}

.skeleton-line:last-child {
  margin-bottom: 0;
}

@keyframes shimmer {
  0% {
    background-position: -200px 0;
  }
  100% {
    background-position: 200px 0;
  }
}
</style>

