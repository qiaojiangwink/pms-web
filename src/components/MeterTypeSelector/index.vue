<template>
  <div class="meter-type-selector">
    <el-cascader
      v-model="selectedValue"
      :options="meterTypeTree"
      :props="cascaderProps"
      :placeholder="placeholder"
      :clearable="clearable"
      :size="size"
      filterable
      :show-all-levels="false"
      @change="handleChange"
      @clear="handleClear"
    />
  </div>
</template>

<script>
import { getMeterTypeTree } from '@/api/system/meterType'

export default {
  name: 'MeterTypeSelector',
  props: {
    value: {
      type: [String, Array],
      default: null
    },
    // 是否支持多选
    multiple: {
      type: Boolean,
      default: false
    },
    // 占位符
    placeholder: {
      type: String,
      default: '请选择电表类型'
    },
    // 是否可清空
    clearable: {
      type: Boolean,
      default: true
    },
    // 尺寸
    size: {
      type: String,
      default: 'small'
    }
  },
  data() {
    return {
      meterTypeTree: [],
      selectedValue: null,
      cascaderProps: {
        checkStrictly: true, // 允许选择任意一级
        value: 'typeName',
        label: 'typeName',
        children: 'children',
        emitPath: false // 只返回选中节点的值，不返回完整路径
      }
    }
  },
  watch: {
    value: {
      handler(newVal) {
        this.selectedValue = newVal
      },
      immediate: true
    }
  },
  created() {
    this.getMeterTypeTree()
  },
  methods: {
    /** 获取电表类型树形结构 */
    getMeterTypeTree() {
      getMeterTypeTree().then(response => {
        this.meterTypeTree = response.data || []
      }).catch(error => {
        console.error('获取电表类型树失败:', error)
        this.meterTypeTree = []
      })
    },
    
    /** 选择变化处理 */
    handleChange(value) {
      this.selectedValue = value
      
      // 判断选择的是父类还是子类
      const selectedNode = this.findNodeByValue(this.meterTypeTree, value)
      let queryType = 'exact' // 默认精准查询
      
      if (selectedNode) {
        // 如果选中的节点有子节点，说明是父类，使用模糊查询
        if (selectedNode.children && selectedNode.children.length > 0) {
          queryType = 'fuzzy'
        }
      }
      
      // 触发事件，传递选中值和查询类型
      this.$emit('input', value)
      this.$emit('change', value, queryType)
    },
    
    /** 清空处理 */
    handleClear() {
      this.selectedValue = null
      this.$emit('input', null)
      this.$emit('change', null, 'exact')
    },
    
    /** 根据值查找节点 */
    findNodeByValue(tree, value) {
      if (!tree || !value) return null
      
      for (let node of tree) {
        if (node.typeName === value) {
          return node
        }
        if (node.children && node.children.length > 0) {
          const found = this.findNodeByValue(node.children, value)
          if (found) {
            return found
          }
        }
      }
      return null
    }
  }
}
</script>

<style scoped>
.meter-type-selector {
  width: 100%;
}
</style>