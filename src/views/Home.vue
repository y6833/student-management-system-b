<template>
  <div class="home-container">
    <div class="welcome-section">
      <h1 class="welcome-title">欢迎使用学习管理系统</h1>
      <p class="welcome-subtitle">让学习变得更简单、更高效</p>
    </div>

    <div class="video-section">
      <el-button class="nav-button prev-button"
                 @click="upSlide"
                 icon="el-icon-arrow-left"
                 circle/>

      <div class="carousel-container">
        <carousel :per-page="1"
                  :navigate-to="currentIndex"
                  :mouse-drag="true"
                  :pagination="true">
          <slide v-for="(video, index) in videos" :key="index">
            <div class="video-wrapper">
              <video
                v-if="index == currentIndex"
                :src="video"
                controls
                class="video-player"
              ></video>
            </div>
          </slide>
        </carousel>
      </div>

      <el-button class="nav-button next-button"
                 @click="nextSlide"
                 icon="el-icon-arrow-right"
                 circle/>
    </div>

    <div class="features-section">
      <el-row :gutter="20">
        <el-col :span="8">
          <div class="feature-card">
            <i class="el-icon-reading feature-icon"></i>
            <h3>课程管理</h3>
            <p>轻松管理课程内容和学习进度</p>
          </div>
        </el-col>
        <el-col :span="8">
          <div class="feature-card">
            <i class="el-icon-data-analysis feature-icon"></i>
            <h3>成绩分析</h3>
            <p>实时跟踪学习成果和表现</p>
          </div>
        </el-col>
        <el-col :span="8">
          <div class="feature-card">
            <i class="el-icon-connection feature-icon"></i>
            <h3>在线互动</h3>
            <p>促进师生之间的交流与互动</p>
          </div>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script>
  import { Carousel, Slide } from 'vue-carousel'
  import { getPage } from '@/api/files'
  export default {
    components: {
      Carousel,
      Slide
    },
    name: 'Home',
    data() {
      return {
        videos: [],
        currentIndex: 0
      }
    },
    created() {
      this.getVideoList()
    },
    methods: {
      async getVideoList() {
        const params = {
          pageNum: 1,
          pageSize: 10,
          name: '',
          type: 'mp4'
        }
        const res = await getPage(params)
        if (res.code == 200) {
          res.data.records.forEach(element => {
            this.videos.push(element.url)
          })
        // console.log(this.videos);
        }
      },
      nextSlide() {
        this.currentIndex = (this.currentIndex + 1) % this.videos.length
      },
      upSlide() {
        this.currentIndex = (this.currentIndex - 1) % this.videos.length
      }
    }
  }
</script>

<style lang="scss" scoped>
@import '@/styles/variables.scss';
@import '@/styles/mixins.scss';

.home-container {
  @include page-container;
  background: linear-gradient(135deg, #f0f7ff 0%, #fff 100%);

  @include mobile {
    padding: $spacing-md;
  }
}

.welcome-section {
  text-align: center;
  margin-bottom: $spacing-xl;
  padding: $spacing-xl 0;

  @include mobile {
    padding: $spacing-lg 0;
    margin-bottom: $spacing-lg;
  }

  .welcome-title {
    font-size: $font-size-title;
    color: $text-primary;
    margin-bottom: $spacing-md;
    font-weight: $font-weight-bold;
    background: linear-gradient(to right, $primary-color, #36b9fd);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;

    @include mobile {
      font-size: $font-size-xxl;
    }
  }

  .welcome-subtitle {
    font-size: $font-size-lg;
    color: $text-secondary;
    margin: 0;

    @include mobile {
      font-size: $font-size-md;
    }
  }
}

.video-section {
  @include flex-center;
  margin-bottom: $spacing-xl;
  padding: $spacing-lg;
  flex-wrap: wrap;
  gap: $spacing-md;

  @include mobile {
    flex-direction: column;
    padding: $spacing-md;
    margin-bottom: $spacing-lg;
  }

  .carousel-container {
    width: 800px;
    max-width: 100%;
    margin: 0 $spacing-lg;
    background: $bg-color;
    border-radius: $border-radius-md;
    box-shadow: $shadow-md;
    overflow: hidden;

    @include tablet-up {
      width: 90%;
    }

    @include mobile {
      width: 100%;
      margin: 0;
    }
  }

  .video-wrapper {
    padding: $spacing-lg;

    @include mobile {
      padding: $spacing-md;
    }

    .video-player {
      width: 100%;
      border-radius: $border-radius-sm;
    }
  }

  .nav-button {
    width: 40px;
    height: 40px;
    padding: 0;
    font-size: 16px;
    flex-shrink: 0;
    transition: all $transition-base $ease-out;

    &:hover {
      transform: scale(1.1);
      box-shadow: $shadow-sm;
    }

    @include mobile {
      display: none; // 移动端隐藏导航按钮，使用轮播本身的导航
    }
  }
}

.features-section {
  padding: $spacing-xl 0;

  @include mobile {
    padding: $spacing-lg 0;
  }

  .feature-card {
    @include card-base;
    @include card-hover;
    padding: $spacing-xl;
    text-align: center;
    height: 100%;

    @include mobile {
      padding: $spacing-lg;
      margin-bottom: $spacing-md;
    }

    .feature-icon {
      font-size: 48px;
      color: $primary-color;
      margin-bottom: $spacing-lg;
      transition: transform $transition-base $ease-out;
    }

    &:hover .feature-icon {
      transform: scale(1.1);
    }

    h3 {
      font-size: $font-size-xl;
      color: $text-primary;
      margin-bottom: $spacing-md;
      font-weight: $font-weight-bold;
    }

    p {
      color: $text-secondary;
      margin: 0;
      line-height: $line-height-md;
    }
  }
}

// 自定义 carousel 样式
::v-deep .VueCarousel-pagination {
  .VueCarousel-dot {
    margin-top: 20px;

    button {
      width: 8px !important;
      height: 8px !important;
      border-radius: 50% !important;
      background-color: #d9d9d9 !important;

      &:focus {
        outline: none;
      }
    }

    &.VueCarousel-dot--active button {
      background-color: #1890ff !important;
    }
  }
}
</style>
