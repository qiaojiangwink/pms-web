<template>
  <div class="error-log-container">
    <!-- 左侧收发器树形结构 -->
    <div class="left-tree-panel">
      <div class="tree-header">
        <span class="tree-title">收发器类型</span>
        <el-button
          type="text"
          size="mini"
          icon="el-icon-refresh"
          @click="refreshMeterTypeTree"
          title="刷新"
        />
      </div>
      <div class="tree-content">
        <el-tree
          ref="meterTypeTree"
          :data="meterTypeTree"
          :props="treeProps"
          node-key="id"
          :expand-on-click-node="false"
          :highlight-current="true"
          :default-expand-all="false"
          @node-click="handleTreeNodeClick"
        >
          <span class="custom-tree-node" slot-scope="{ node, data }">
            <span class="tree-node-label" :title="node.label">
              <i :class="data.children && data.children.length > 0 ? 'el-icon-office-building' : 'el-icon-s-home'"></i>
              {{ node.label }}
            </span>
          </span>
        </el-tree>
      </div>
    </div>

    <!-- 右侧内容区域 -->
    <div class="right-content-panel">
      <div class="Jcommon-layout">
        <div class="Jcommon-layout-center">
          <el-row class="Jcommon-search-box" :gutter="16">
            <el-form :model="queryParams" ref="queryForm" v-show="showSearch">
              <el-row :gutter="16">
                <el-col :span="4">
                  <el-form-item label="电表号" prop="meterNumber">
                    <el-input
                      v-model="queryParams.meterNumber"
                      placeholder="请输入电表号"
                      clearable
                      size="small"
                      @keyup.enter.native="handleQuery"
                    />
                  </el-form-item>
                </el-col>
                <el-col :span="4">
                  <el-form-item label="操作方法" prop="operationMethod">
                    <el-select
                      v-model="queryParams.operationMethod"
                      placeholder="请选择操作方法"
                      clearable
                      size="small"
                      @change="handleQuery"
                    >
                      <el-option label="自动抄表断闸" value="自动抄表断闸" />
                      <el-option label="普通抄表" value="普通抄表" />
                      <el-option label="自动写表分合" value="自动写表分合" />
                      <el-option label="页面写表无分合" value="页面写表无分合" />
                      <el-option label="分合闸控制" value="分合闸控制" />
                      <el-option label="功率设置" value="功率设置" />
                      <el-option label="批量写零" value="批量写零" />
                      <el-option label="乱码清零" value="乱码清零" />
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="4">
                  <el-form-item label="处理状态" prop="isHandled">
                    <el-select
                      v-model="queryParams.isHandled"
                      placeholder="请选择处理状态"
                      clearable
                      size="small"
                      @change="handleQuery"
                    >
                      <el-option label="未处理" value="0" />
                      <el-option label="已处理" value="1" />
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="4">
                  <el-form-item label="操作人" prop="operator">
                    <el-input
                      v-model="queryParams.operator"
                      placeholder="请输入操作人"
                      clearable
                      size="small"
                      @keyup.enter.native="handleQuery"
                    />
                  </el-form-item>
                </el-col>
                <el-col :span="4">
                  <el-form-item>
                    <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
                    <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
                  </el-form-item>
                </el-col>
              </el-row>
            </el-form>
          </el-row>

          <div class="Jcommon-layout-main Jflex-main" style="margin-top: 0;">
            <div class="Jcommon-head" style="padding-bottom: 4px;">
              <el-row :gutter="8" style="margin-bottom: 4px;">
                <el-col :span="1.5">
                  <el-badge :value="unhandledCount" :hidden="unhandledCount === 0" class="badge-item">
                    <el-button
                      type="warning"
                      plain
                      icon="el-icon-warning"
                      size="mini"
                      @click="showUnhandledOnly"
                    >未处理错误
                    </el-button>
                  </el-badge>
                </el-col>
                <el-col :span="1.5">
                  <el-button
                    type="success"
                    plain
                    icon="el-icon-check"
                    size="mini"
                    :disabled="ids.length === 0"
                    @click="handleBatchHandle"
                  >批量处理
                  </el-button>
                </el-col>
                <el-col :span="1.5">
                  <el-button
                    type="danger"
                    plain
                    icon="el-icon-delete"
                    size="mini"
                    :disabled="ids.length === 0"
                    @click="handleDelete"
                  >删除
                  </el-button>
                </el-col>
                <el-col :span="1.5">
                  <el-button
                    type="warning"
                    plain
                    icon="el-icon-download"
                    size="mini"
                    @click="handleExport"
                  >导出
                  </el-button>
                </el-col>
              </el-row>
              <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
            </div>

            <el-table v-loading="loading" :data="errorLogList" @selection-change="handleSelectionChange" style="margin-top: 4px;" border height="calc(100vh - 300px)">
              <el-table-column type="selection" width="50" align="center" />
              <el-table-column label="操作人" align="center" prop="operator" width="70" />
              <el-table-column label="操作方法" align="center" prop="operationMethod" width="80" />
              <el-table-column label="电表号" align="center" prop="meterNumber" width="90" />
              <el-table-column label="户号" align="center" prop="householdNumber" width="70" />
              <el-table-column label="门牌号" align="center" prop="address" width="130" />
              <el-table-column label="收发器类型" align="center" prop="meterType" width="100" />
              <el-table-column label="错误类型" align="center" prop="errorType" width="100" />
              <el-table-column label="错误信息" align="center" prop="errorMessage" min-width="120" />
              <el-table-column label="发生时间" align="center" prop="createTime" width="140">
                <template slot-scope="scope">
                  <span>{{ formatTime(scope.row.createTime) }}</span>
                </template>
              </el-table-column>
              <el-table-column label="处理状态" align="center" prop="isHandled" width="80">
                <template slot-scope="scope">
                  <span :style="{ color: scope.row.isHandled === '1' ? '#67C23A' : '#F56C6C', fontSize: '18px' }">
                    {{ scope.row.isHandled === '1' ? '✓' : '✗' }}
                  </span>
                </template>
              </el-table-column>
              <el-table-column label="处理人" align="center" prop="handleBy" width="70" />
              <el-table-column label="处理时间" align="center" prop="handleTime" width="140">
                <template slot-scope="scope">
                  <span v-if="scope.row.handleTime">{{ formatTime(scope.row.handleTime) }}</span>
                  <span v-else>-</span>
                </template>
              </el-table-column>
              <el-table-column label="操作" align="center" width="110">
                <template slot-scope="scope">
                  <el-button
                    v-if="scope.row.isHandled === '0'"
                    size="mini"
                    type="text"
                    icon="el-icon-check"
                    @click="handleSingleHandle(scope.row)"
                  >处理
                  </el-button>
                  <el-button
                    size="mini"
                    type="text"
                    icon="el-icon-view"
                    @click="handleDetail(scope.row)"
                  >详情
                  </el-button>
                </template>
              </el-table-column>
            </el-table>

            <pagination
              v-show="total > 0"
              :total="total"
              :page.sync="queryParams.currentPage"
              :limit.sync="queryParams.pageSize"
              @pagination="getList"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- 处理对话框 -->
    <el-dialog title="处理错误" :visible.sync="handleDialogVisible" width="500px" append-to-body>
      <el-form ref="handleForm" :model="handleForm" label-width="100px">
        <el-form-item label="错误信息">
          <div class="error-info-box">{{ currentError.errorMessage }}</div>
        </el-form-item>
        <el-form-item label="处理人" prop="handleBy">
          <el-input
            v-model="handleForm.handleBy"
            placeholder="请输入处理人"
          />
        </el-form-item>
        <el-form-item label="处理备注" prop="handleRemark">
          <el-input
            type="textarea"
            v-model="handleForm.handleRemark"
            placeholder="请输入处理备注"
            :rows="3"
          />
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="submitHandle">确认处理</el-button>
        <el-button @click="handleDialogVisible = false">取 消</el-button>
      </div>
    </el-dialog>

    <!-- 详情对话框 -->
    <el-dialog title="错误详情" :visible.sync="detailDialogVisible" width="600px" append-to-body>
      <el-descriptions :column="2" border>
        <el-descriptions-item label="操作人">{{ detailData.operator }}</el-descriptions-item>
        <el-descriptions-item label="操作方法">{{ detailData.operationMethod }}</el-descriptions-item>
        <el-descriptions-item label="电表号">{{ detailData.meterNumber }}</el-descriptions-item>
        <el-descriptions-item label="户号">{{ detailData.householdNumber }}</el-descriptions-item>
        <el-descriptions-item label="门牌号" :span="2">{{ detailData.address }}</el-descriptions-item>
        <el-descriptions-item label="收发器类型" :span="2">{{ detailData.meterType }}</el-descriptions-item>
        <el-descriptions-item label="错误类型" :span="2">{{ detailData.errorType }}</el-descriptions-item>
        <el-descriptions-item label="错误信息" :span="2">{{ detailData.errorMessage }}</el-descriptions-item>
        <el-descriptions-item label="执行耗时">{{ detailData.executionTime }} ms</el-descriptions-item>
        <el-descriptions-item label="发生时间">{{ formatTime(detailData.createTime) }}</el-descriptions-item>
        <el-descriptions-item label="处理状态">
          <el-tag :type="detailData.isHandled === '1' ? 'success' : 'danger'" size="small">
            {{ detailData.isHandled === '1' ? '已处理' : '未处理' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="处理人">{{ detailData.handleBy || '-' }}</el-descriptions-item>
        <el-descriptions-item label="处理时间" :span="2">{{ detailData.handleTime ? formatTime(detailData.handleTime) : '-' }}</el-descriptions-item>
        <el-descriptions-item label="处理备注" :span="2">{{ detailData.handleRemark || '-' }}</el-descriptions-item>
      </el-descriptions>
      <div slot="footer" class="dialog-footer">
        <el-button @click="detailDialogVisible = false">关 闭</el-button>
      </div>
    </el-dialog>

    <!-- 导出日期选择对话框 -->
    <el-dialog title="选择导出日期区间" :visible.sync="exportDialogVisible" width="450px" append-to-body>
      <el-form>
        <el-form-item label="日期区间">
          <el-date-picker
            v-model="exportDateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="yyyy-MM-dd"
            style="width: 100%"
          />
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" :loading="exportLoading" @click="confirmExport">确认导出</el-button>
        <el-button @click="exportDialogVisible = false">取 消</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { listMeterErrorLog, handleError, batchHandleErrors, getUnhandledCount, delMeterErrorLog, exportMeterErrorLog } from '@/api/system/meterErrorLog';
import { getMeterTypeTree } from '@/api/system/meterType';

export default {
  name: 'MeterErrorLog',
  data() {
    return {
      loading: true,
      showSearch: true,
      ids: [],
      total: 0,
      errorLogList: [],
      unhandledCount: 0,
      queryParams: {
        currentPage: 1,
        pageSize: 100,
        meterNumber: null,
        meterType: null,
        operationMethod: null,
        isHandled: null,
        operator: null,
        queryType: 'exact',
      },
      // 树形结构相关
      meterTypeTree: [],
      treeProps: {
        children: 'children',
        label: 'typeName'
      },
      currentSelectedMeterType: null,
      // 处理对话框
      handleDialogVisible: false,
      handleForm: {
        handleBy: '',
        handleRemark: ''
      },
      currentError: {},
      isBatchHandle: false,
      // 详情对话框
      detailDialogVisible: false,
      detailData: {},
      // 导出对话框
      exportDialogVisible: false,
      exportDateRange: null,
      exportLoading: false,
    };
  },
  created() {
    this.getList();
    this.loadMeterTypeTree();
    this.loadUnhandledCount();
  },
  methods: {
    /** 查询列表 */
    getList() {
      this.loading = true;
      listMeterErrorLog(this.queryParams).then(response => {
        this.errorLogList = response.rows || response.data || [];
        this.total = response.total || 0;
        this.loading = false;
      }).catch(() => {
        this.loading = false;
      });
    },

    /** 加载未处理数量 */
    loadUnhandledCount() {
      getUnhandledCount().then(response => {
        this.unhandledCount = response.data || 0;
      });
    },

    /** 加载收发器类型树 */
    loadMeterTypeTree() {
      getMeterTypeTree().then(response => {
        this.meterTypeTree = response.data || [];
      }).catch(error => {
        console.error('获取收发器类型树失败:', error);
        this.meterTypeTree = [];
      });
    },

    /** 刷新收发器类型树 */
    refreshMeterTypeTree() {
      this.loadMeterTypeTree();
      this.$modal.msgSuccess('刷新成功');
    },

    /** 处理树节点点击 */
    handleTreeNodeClick(data) {
      this.currentSelectedMeterType = data;
      this.queryParams.meterType = data.typeName;

      let queryType = 'exact';
      if (data.children && data.children.length > 0) {
        queryType = 'fuzzy';
      }
      this.queryParams.queryType = queryType;
      this.handleQuery();
    },

    /** 搜索按钮操作 */
    handleQuery() {
      this.queryParams.currentPage = 1;
      this.getList();
    },

    /** 重置按钮操作 */
    resetQuery() {
      this.resetForm('queryForm');
      this.queryParams = {
        currentPage: 1,
        pageSize: 100,
        meterNumber: null,
        meterType: null,
        operationMethod: null,
        isHandled: null,
        operator: null,
        queryType: 'exact',
      };
      this.currentSelectedMeterType = null;
      if (this.$refs.meterTypeTree) {
        this.$refs.meterTypeTree.setCurrentKey(null);
      }
      this.handleQuery();
    },

    /** 只显示未处理 */
    showUnhandledOnly() {
      this.queryParams.isHandled = '0';
      this.handleQuery();
    },

    /** 多选框选中数据 */
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.id);
    },

    /** 单条处理 */
    handleSingleHandle(row) {
      this.currentError = row;
      this.isBatchHandle = false;
      this.handleForm.handleBy = this.$store.getters.name || '';
      this.handleForm.handleRemark = '';
      this.handleDialogVisible = true;
    },

    /** 批量处理 */
    handleBatchHandle() {
      if (this.ids.length === 0) {
        this.$modal.msgWarning('请选择要处理的记录');
        return;
      }
      this.currentError = { errorMessage: `共选中 ${this.ids.length} 条记录` };
      this.isBatchHandle = true;
      this.handleForm.handleBy = this.$store.getters.name || '';
      this.handleForm.handleRemark = '';
      this.handleDialogVisible = true;
    },

    /** 提交处理 */
    submitHandle() {
      if (this.isBatchHandle) {
        batchHandleErrors(this.ids, this.handleForm.handleBy, this.handleForm.handleRemark).then(() => {
          this.$modal.msgSuccess('批量处理成功');
          this.handleDialogVisible = false;
          this.getList();
          this.loadUnhandledCount();
        });
      } else {
        handleError(this.currentError.id, this.handleForm.handleBy, this.handleForm.handleRemark).then(() => {
          this.$modal.msgSuccess('处理成功');
          this.handleDialogVisible = false;
          this.getList();
          this.loadUnhandledCount();
        });
      }
    },

    /** 查看详情 */
    handleDetail(row) {
      this.detailData = row;
      this.detailDialogVisible = true;
    },

    /** 删除 */
    handleDelete() {
      if (this.ids.length === 0) {
        this.$modal.msgWarning('请选择要删除的记录');
        return;
      }
      this.$modal.confirm('确定删除选中的记录吗？').then(() => {
        return delMeterErrorLog(this.ids.join(','));
      }).then(() => {
        this.$modal.msgSuccess('删除成功');
        this.getList();
        this.loadUnhandledCount();
      });
    },

    /** 格式化时间 */
    formatTime(time) {
      if (!time) return '-';
      return new Date(time).toLocaleString();
    },

    /** 导出按钮点击 */
    handleExport() {
      // 默认选择最近7天
      const today = new Date();
      const weekAgo = new Date();
      weekAgo.setDate(today.getDate() - 7);
      this.exportDateRange = [
        weekAgo.toISOString().split('T')[0],
        today.toISOString().split('T')[0]
      ];
      this.exportDialogVisible = true;
    },

    /** 确认导出 */
    confirmExport() {
      if (!this.exportDateRange || this.exportDateRange.length !== 2) {
        this.$modal.msgWarning('请选择导出日期区间');
        return;
      }
      this.exportLoading = true;
      const [startDate, endDate] = this.exportDateRange;
      exportMeterErrorLog(startDate, endDate).then(response => {
        // 下载文件
        const blob = new Blob([response], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `电表错误日志_${startDate}_至_${endDate}.xlsx`;
        link.click();
        window.URL.revokeObjectURL(url);
        this.exportDialogVisible = false;
        this.$modal.msgSuccess('导出成功');
      }).catch(() => {
        this.$modal.msgError('导出失败');
      }).finally(() => {
        this.exportLoading = false;
      });
    },
  },
};
</script>

<style scoped>
/* 主容器样式 */
.error-log-container {
  display: flex;
  height: 100vh;
  overflow: hidden;
}

/* 左侧树形面板 */
.left-tree-panel {
  width: 10%;
  min-width: 180px;
  background: #fff;
  border-right: 1px solid #e8e8e8;
  display: flex;
  flex-direction: column;
  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.08);
}

.tree-header {
  padding: 16px;
  border-bottom: 1px solid #e8e8e8;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #fafafa;
}

.tree-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.tree-content {
  flex: 1;
  overflow-y: auto;
  padding: 10px;
}

.tree-content::-webkit-scrollbar {
  width: 6px;
}

.tree-content::-webkit-scrollbar-thumb {
  background-color: #ddd;
  border-radius: 3px;
}

.tree-content::-webkit-scrollbar-thumb:hover {
  background-color: #bbb;
}

/* 树节点样式 */
.custom-tree-node {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 14px;
  padding-right: 8px;
}

.tree-node-label {
  display: flex;
  align-items: center;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.tree-node-label i {
  margin-right: 6px;
  color: #409EFF;
}

/* 右侧内容面板 */
.right-content-panel {
  flex: 1;
  width: 90%;
  overflow: auto;
  background: #f5f7fa;
}

/* Element UI tree 的样式调整 */
.left-tree-panel >>> .el-tree-node__content {
  height: 36px;
  line-height: 36px;
  border-radius: 4px;
  margin-bottom: 2px;
  transition: all 0.3s;
}

.left-tree-panel >>> .el-tree-node__content:hover {
  background-color: #f0f7ff;
}

.left-tree-panel >>> .el-tree-node.is-current > .el-tree-node__content {
  background-color: #e6f7ff;
  color: #1890ff;
  font-weight: 500;
}

.left-tree-panel >>> .el-tree-node__expand-icon {
  color: #666;
}

.left-tree-panel >>> .el-tree-node__expand-icon.is-leaf {
  color: transparent;
}

/* 按钮区域样式优化 */
.Jcommon-head {
  padding-top: 8px;
}

.Jcommon-head .el-button--mini {
  padding: 7px 10px;
  margin: 0;
}

.Jcommon-head .el-col {
  padding-left: 4px;
  padding-right: 4px;
  margin-bottom: 4px;
}

/* 错误信息框 */
.error-info-box {
  background: #fef0f0;
  border: 1px solid #fbc4c4;
  border-radius: 4px;
  padding: 10px;
  color: #f56c6c;
  word-break: break-all;
}

/* 徽章样式 */
.badge-item {
  margin-right: 10px;
}

.badge-item >>> .el-badge__content {
  top: 5px;
  right: 15px;
}
</style>
