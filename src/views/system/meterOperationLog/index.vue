<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" :inline="true" v-show="showSearch" label-width="80px">
      <el-form-item label="收发器号" prop="meterType">
        <MeterTypeSelector
          v-model="queryParams.meterType"
          placeholder="请选择电表类型"
          size="small"
          style="width: 200px;"
          @change="handleMeterTypeChange"
        />
      </el-form-item>
      <el-form-item label="操作方法" prop="operationMethod">
        <el-select
          v-model="queryParams.operationMethod"
          placeholder="请选择操作方法"
          clearable
          size="small"
          style="width: 200px"
        >
          <el-option label="自动抄表断闸" value="自动抄表断闸" />
          <el-option label="普通抄表" value="普通抄表" />
          <el-option label="写零不抄" value="写零不抄" />
          <el-option label="自动写表分合" value="自动写表分合" />
          <el-option label="页面写表无分合" value="页面写表无分合" />
          <el-option label="分合闸控制" value="分合闸控制" />
          <el-option label="功率设置" value="功率设置" />
          <el-option label="批量写表" value="批量写表" />
          <el-option label="批量分合闸" value="批量分合闸" />
        </el-select>
      </el-form-item>
      <el-form-item label="操作结果" prop="operationResult">
        <el-select
          v-model="queryParams.operationResult"
          placeholder="操作结果"
          clearable
          size="small"
          style="width: 200px"
        >
          <el-option label="成功" value="成功" />
          <el-option label="失败" value="失败" />
        </el-select>
      </el-form-item>
      <el-form-item label="操作时间">
        <el-date-picker
          v-model="dateRange"
          size="small"
          style="width: 240px"
          value-format="yyyy-MM-dd"
          type="daterange"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
        ></el-date-picker>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="danger"
          plain
          icon="el-icon-delete"
          size="mini"
          :disabled="multiple"
          @click="handleDelete"
          v-hasPermi="['system:meterOperationLog:remove']"
        >删除</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="danger"
          plain
          icon="el-icon-delete"
          size="mini"
          @click="handleClean"
          v-hasPermi="['system:meterOperationLog:remove']"
        >清空</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="el-icon-download"
          size="mini"
          :loading="exportLoading"
          @click="handleExport"
          v-hasPermi="['system:meterOperationLog:export']"
        >导出</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="info"
          plain
          icon="el-icon-pie-chart"
          size="mini"
          @click="handleStats"
          v-hasPermi="['system:meterOperationLog:query']"
        >统计</el-button>
      </el-col>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table ref="tables" v-loading="loading" :data="list" @selection-change="handleSelectionChange" :default-sort="defaultSort" @sort-change="handleSortChange">
      <el-table-column type="selection" width="55" align="center" />
<!--      <el-table-column label="日志编号" align="center" prop="id" width="80" />-->
<!--      <el-table-column label="操作人员" align="center" prop="operator" width="100" :show-overflow-tooltip="true" />-->
      <el-table-column label="操作方法" align="center" prop="operationMethod" width="130">
        <template slot-scope="scope">
          <el-tag v-if="scope.row.operationMethod === '自动抄表断闸'" type="primary">自动抄表断闸</el-tag>
          <el-tag v-else-if="scope.row.operationMethod === '普通抄表'" type="success">普通抄表</el-tag>
          <el-tag v-else-if="scope.row.operationMethod === '写零不抄'" type="info">写零不抄</el-tag>
          <el-tag v-else-if="scope.row.operationMethod === '自动写表分合'" type="warning">自动写表分合</el-tag>
          <el-tag v-else-if="scope.row.operationMethod === '页面写表无分合'" type="">页面写表无分合</el-tag>
          <el-tag v-else-if="scope.row.operationMethod === '分合闸控制'" type="danger">分合闸控制</el-tag>
          <el-tag v-else-if="scope.row.operationMethod === '功率设置'" type="primary">功率设置</el-tag>
          <el-tag v-else-if="scope.row.operationMethod === '批量写表'" type="success">批量写表</el-tag>
          <el-tag v-else-if="scope.row.operationMethod === '批量分合闸'" type="warning">批量分合闸</el-tag>
          <el-tag v-else type="info">{{ scope.row.operationMethod }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="电表类型" align="center" prop="meterType" width="100" :show-overflow-tooltip="true" />
      <el-table-column label="电表号" align="center" prop="meterNumber" width="120" :show-overflow-tooltip="true" />
      <el-table-column label="户号" align="center" prop="householdNumber" :show-overflow-tooltip="true" />

      <el-table-column label="操作详情" align="center" prop="operationDetails" width="250" :show-overflow-tooltip="true" />
      <el-table-column label="操作结果" align="center" prop="operationResult" width="80">
        <template slot-scope="scope">
          <el-tag v-if="scope.row.operationResult === '成功'" type="success">成功</el-tag>
          <el-tag v-else-if="scope.row.operationResult === '失败'" type="danger">失败</el-tag>
          <el-tag v-else type="info">{{ scope.row.operationResult }}</el-tag>
        </template>
      </el-table-column>
<!--      <el-table-column label="电表响应" align="center" prop="meterResponse" width="150" :show-overflow-tooltip="true" />-->
      <el-table-column label="错误信息" align="center" prop="errorMessage" width="150" :show-overflow-tooltip="true" />
<!--      <el-table-column label="执行时间" align="center" prop="executionTime" width="100">-->
<!--        <template slot-scope="scope">-->
<!--          <span>{{ scope.row.executionTime }}ms</span>-->
<!--        </template>-->
<!--      </el-table-column>-->
<!--      <el-table-column label="备注信息" align="center" prop="remarks" width="150" :show-overflow-tooltip="true" />-->
      <el-table-column label="操作时间" align="center" prop="operationTime" sortable="custom" :sort-orders="['descending', 'ascending']" width="160">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.operationTime) }}</span>
        </template>
      </el-table-column>
<!--      <el-table-column label="创建时间" align="center" prop="createTime" width="180">-->
<!--        <template slot-scope="scope">-->
<!--          <span>{{ parseTime(scope.row.createTime) }}</span>-->
<!--        </template>-->
<!--      </el-table-column>-->
<!--      <el-table-column label="更新时间" align="center" prop="updateTime" width="180">-->
<!--        <template slot-scope="scope">-->
<!--          <span>{{ parseTime(scope.row.updateTime) }}</span>-->
<!--        </template>-->
<!--      </el-table-column>-->
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width" width="120">
        <template slot-scope="scope">
          <el-button
            size="mini"
            type="text"
            icon="el-icon-view"
            @click="handleView(scope.row)"
            v-hasPermi="['system:meterOperationLog:query']"
          >详细</el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination
      v-show="total>0"
      :total="total"
      :page.sync="queryParams.pageNum"
      :limit.sync="queryParams.pageSize"
      :page-sizes="[50, 200, 500]"
      @pagination="getList"
    />

    <!-- 电表操作日志详细 -->
    <el-dialog title="电表操作日志详细" :visible.sync="open" width="800px" append-to-body>
      <el-form ref="form" :model="form" label-width="120px" size="mini">
        <el-row>
          <el-col :span="12">
            <el-form-item label="日志编号：">{{ form.id }}</el-form-item>
            <el-form-item label="操作人员：">{{ form.operator }}</el-form-item>
            <el-form-item label="操作方法：">
              <el-tag v-if="form.operationMethod === '设置电表功率'" type="primary">设置电表功率</el-tag>
              <el-tag v-else-if="form.operationMethod === '批量写表'" type="success">批量写表</el-tag>
              <el-tag v-else-if="form.operationMethod === '批量分合闸'" type="warning">批量分合闸</el-tag>
              <el-tag v-else-if="form.operationMethod === '读取电表数据'" type="info">读取电表数据</el-tag>
              <el-tag v-else-if="form.operationMethod === '电表参数配置'" type="primary">电表参数配置</el-tag>
              <el-tag v-else-if="form.operationMethod === '电表时间校准'" type="success">电表时间校准</el-tag>
              <el-tag v-else-if="form.operationMethod === '电表状态查询'" type="info">电表状态查询</el-tag>
              <el-tag v-else-if="form.operationMethod === '电表复位操作'" type="danger">电表复位操作</el-tag>
              <el-tag v-else-if="form.operationMethod === '电表固件升级'" type="warning">电表固件升级</el-tag>
              <el-tag v-else type="info">{{ form.operationMethod }}</el-tag>
            </el-form-item>
            <el-form-item label="电表号：">{{ form.meterNumber }}</el-form-item>
            <el-form-item label="户号：">{{ form.householdNumber }}</el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="电表类型：">{{ form.meterType }}</el-form-item>
            <el-form-item label="操作结果：">
              <el-tag v-if="form.operationResult === '成功'" type="success">成功</el-tag>
              <el-tag v-else-if="form.operationResult === '失败'" type="danger">失败</el-tag>
              <el-tag v-else type="info">{{ form.operationResult }}</el-tag>
            </el-form-item>
            <el-form-item label="执行时间：">{{ form.executionTime }}ms</el-form-item>
            <el-form-item label="操作时间：">{{ parseTime(form.operationTime) }}</el-form-item>
            <el-form-item label="创建时间：">{{ parseTime(form.createTime) }}</el-form-item>
            <el-form-item label="更新时间：">{{ parseTime(form.updateTime) }}</el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="操作详情：">
              <el-input type="textarea" :rows="3" v-model="form.operationDetails" readonly></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="电表响应：">
              <el-input type="textarea" :rows="3" v-model="form.meterResponse" readonly></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="错误信息：">
              <el-input type="textarea" :rows="2" v-model="form.errorMessage" readonly></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="备注信息：">
              <el-input type="textarea" :rows="2" v-model="form.remarks" readonly></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="open = false">关 闭</el-button>
      </div>
    </el-dialog>

    <!-- 操作统计对话框 -->
    <el-dialog title="电表操作统计" :visible.sync="statsOpen" width="600px" append-to-body>
      <el-row :gutter="20">
        <el-col :span="8">
          <div class="stat-card">
            <div class="stat-title">总操作次数</div>
            <div class="stat-value">{{ stats.totalOperations || 0 }}</div>
          </div>
        </el-col>
        <el-col :span="8">
          <div class="stat-card success">
            <div class="stat-title">成功次数</div>
            <div class="stat-value">{{ stats.successOperations || 0 }}</div>
          </div>
        </el-col>
        <el-col :span="8">
          <div class="stat-card danger">
            <div class="stat-title">失败次数</div>
            <div class="stat-value">{{ stats.failureOperations || 0 }}</div>
          </div>
        </el-col>
      </el-row>
      <el-row :gutter="20" style="margin-top: 20px;">
        <el-col :span="12">
          <div class="stat-card">
            <div class="stat-title">成功率</div>
            <div class="stat-value">{{ stats.successRate || '0%' }}</div>
          </div>
        </el-col>
        <el-col :span="12">
          <div class="stat-card">
            <div class="stat-title">平均执行时间</div>
            <div class="stat-value">{{ stats.avgExecutionTime || '0ms' }}</div>
          </div>
        </el-col>
      </el-row>
      <div slot="footer" class="dialog-footer">
        <el-button @click="statsOpen = false">关 闭</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import {
  listMeterOperationLog,
  getMeterOperationLog,
  delMeterOperationLog,
  batchDelMeterOperationLog,
  clearMeterOperationLog,
  exportMeterOperationLog,
  getMeterOperationStats
} from "@/api/system/meterOperationLog";
import MeterTypeSelector from '@/components/MeterTypeSelector'

export default {
  name: "MeterOperationLog",
  components: {
    MeterTypeSelector
  },
  data() {
    return {
      // 遮罩层
      loading: true,
      // 导出遮罩层
      exportLoading: false,
      // 选中数组
      ids: [],
      // 非多个禁用
      multiple: true,
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      // 表格数据
      list: [],
      // 是否显示弹出层
      open: false,
      // 统计弹出层
      statsOpen: false,
      // 统计数据
      stats: {},
      // 日期范围
      dateRange: [],
      // 默认排序
      defaultSort: {prop: 'operationTime', order: 'descending'},
      // 表单参数
      form: {},
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 500,
        meterType: undefined,
        operationMethod: undefined,
        operationResult: undefined
      },
      // 总条数
      total: 0
    };
  },
  created() {
    this.getList();
  },
  methods: {
    /** 查询电表操作日志列表 */
    getList() {
      this.loading = true;
      listMeterOperationLog(this.addDateRange(this.queryParams, this.dateRange)).then(response => {
        // ActionResult结构: {code, msg, data: {rows, total}}
        this.list = response.data.rows || [];
        this.total = response.data.total || 0;
        this.loading = false;
      });
    },
    /** 搜索按钮操作 */
    handleQuery() {
      this.queryParams.pageNum = 1;
      this.getList();
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.dateRange = [];
      this.resetForm("queryForm");
      this.$refs.tables.sort(this.defaultSort.prop, this.defaultSort.order);
      this.handleQuery();
    },
    /** 多选框选中数据 */
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.id);
      this.multiple = !selection.length;
    },
    /** 排序触发事件 */
    handleSortChange(column, prop, order) {
      this.queryParams.orderByColumn = column.prop;
      this.queryParams.isAsc = column.order;
      this.getList();
    },
    /** 详细按钮操作 */
    handleView(row) {
      this.open = true;
      this.form = row;
    },
    /** 删除按钮操作 */
    handleDelete(row) {
      const logIds = row.id || this.ids;
      this.$modal.confirm('是否确认删除日志编号为"' + logIds + '"的数据项？').then(function() {
        return batchDelMeterOperationLog(logIds);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("删除成功");
      }).catch(() => {});
    },
    /** 清空按钮操作 */
    handleClean() {
      this.$modal.confirm('是否确认清空所有电表操作日志数据项？').then(function() {
        return clearMeterOperationLog();
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("清空成功");
      }).catch(() => {});
    },
    /** 导出按钮操作 */
    handleExport() {
      const queryParams = this.queryParams;
      this.$modal.confirm('是否确认导出所有电表操作日志数据项？').then(() => {
        this.exportLoading = true;
        return exportMeterOperationLog(queryParams);
      }).then(response => {
        this.$download.name(response.msg);
        this.exportLoading = false;
      }).catch(() => {
        this.exportLoading = false;
      });
    },
    /** 统计按钮操作 */
    handleStats() {
      getMeterOperationStats(this.addDateRange({}, this.dateRange)).then(response => {
        this.stats = response.data;
        this.statsOpen = true;
      });
    },
    /** 处理收发器号选择变化 */
    handleMeterTypeChange(value, queryType) {
      this.queryParams.meterType = value;
      // 可以根据queryType来决定是精确查询还是模糊查询
      // 这里可以添加额外的逻辑处理
      this.handleQuery();
    }
  }
};
</script>

<style scoped>
.stat-card {
  background: #f8f9fa;
  border: 1px solid #e9ecef;
  border-radius: 4px;
  padding: 20px;
  text-align: center;
  transition: all 0.3s;
}

.stat-card:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.stat-card.success {
  background: #f0f9ff;
  border-color: #67c23a;
}

.stat-card.danger {
  background: #fef0f0;
  border-color: #f56c6c;
}

.stat-title {
  font-size: 14px;
  color: #666;
  margin-bottom: 10px;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #333;
}

.success .stat-value {
  color: #67c23a;
}

.danger .stat-value {
  color: #f56c6c;
}
</style>
