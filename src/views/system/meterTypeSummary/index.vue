<template>
  <div class="app-container">
    <!-- 查询条件 -->
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="收发器" prop="meterType">
        <el-input
          v-model="queryParams.meterType"
          placeholder="请输入收发器名称"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="请选择状态" clearable>
          <el-option
            v-for="dict in dict.type.sys_normal_disable"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <!-- 操作按钮 -->
    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="info"
          plain
          icon="el-icon-sort"
          size="mini"
          @click="toggleExpandAll"
        >展开/折叠</el-button>
      </el-col>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <!-- 树形表格 -->
    <el-table
      v-if="refreshTable"
      v-loading="loading"
      :data="summaryList"
      row-key="id"
      :default-expand-all="isExpandAll"
      :tree-props="{children: 'children', hasChildren: 'hasChildren'}"
      style="width: 100%;"
    >
      <template slot="empty">
        <el-empty description="暂无电表统计数据" />
      </template>
      <el-table-column prop="meterType" label="收发器" :show-overflow-tooltip="true"></el-table-column>
      <el-table-column label="电表数量" align="center" prop="meterNumber" width="200">
        <template slot-scope="scope">
          <el-tag type="success" v-if="scope.row.meterNumber > 0">{{ scope.row.meterNumber }}</el-tag>
          <span v-else style="color: #999;">0</span>
        </template>
      </el-table-column>
      <el-table-column prop="levelDepth" label="层级" width="150" align="center"></el-table-column>
    </el-table>
  </div>
</template>

<script>
import { getMeterTypeSummaryTree } from "@/api/system/meterTypeSummary";

export default {
  name: "MeterTypeSummary",
  dicts: ['sys_normal_disable'],
  data() {
    return {
      // 遮罩层
      loading: true,
      // 显示搜索条件
      showSearch: true,
      // 电表统计表格数据
      summaryList: [],
      // 是否展开，默认全部展开
      isExpandAll: true,
      // 重新渲染表格状态
      refreshTable: true,
      // 查询参数
      queryParams: {
        meterType: null,
        status: null
      }
    };
  },
  created() {
    this.getList();
  },
  methods: {
    /** 查询电表统计列表 */
    getList() {
      this.loading = true;
      getMeterTypeSummaryTree(this.queryParams).then(response => {
        this.summaryList = response.data || [];
        this.loading = false;
      }).catch(error => {
        console.error('获取电表统计失败:', error);
        this.summaryList = [];
        this.loading = false;
        this.$modal.msgError('获取电表统计失败，请稍后重试');
      });
    },
    /** 搜索按钮操作 */
    handleQuery() {
      this.getList();
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.resetForm("queryForm");
      this.handleQuery();
    },
    /** 展开/折叠操作 */
    toggleExpandAll() {
      this.refreshTable = false;
      this.isExpandAll = !this.isExpandAll;
      this.$nextTick(() => {
        this.refreshTable = true;
      });
    }
  }
};
</script>

<style scoped>
.app-container {
  padding: 20px;
  height: 100%;
}

.el-table {
  width: 100% !important;
}
</style>

