<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" :inline="true" v-show="showSearch" label-width="68px" size="small">
      <el-form-item label="收发器号" prop="meterType">
        <MeterTypeSelector
          v-model="queryParams.meterType"
          placeholder="请选择电表类型"
          size="small"
          style="width: 180px;"
          @change="handleMeterTypeChange"
        />
      </el-form-item>
      <el-form-item label="户号" prop="householdNumber">
        <el-input
          v-model="queryParams.householdNumber"
          placeholder="请输入户号(可模糊查)"
          clearable
          size="small"
          style="width: 180px;"
        />
      </el-form-item>
      <el-form-item label="操作方法" prop="operationMethod">
        <el-select
          v-model="queryParams.operationMethod"
          placeholder="请选择操作方法"
          clearable
          size="small"
          style="width: 190px;"
        >
          <el-option label="自动抄表断闸" value="自动抄表断闸" />
          <el-option label="普通抄表" value="普通抄表" />
          <el-option label="批量写零" value="批量写零" />
          <el-option label="自动写表分合" value="自动写表分合" />
          <el-option label="页面写表无分合" value="页面写表无分合" />
          <el-option label="分合闸控制" value="分合闸控制" />
          <el-option label="功率设置" value="功率设置" />
        </el-select>
      </el-form-item>
      <el-form-item label="操作结果" prop="operationResult">
        <el-select
          v-model="queryParams.operationResult"
          placeholder="操作结果"
          clearable
          size="small"
          style="width: 150px;"
        >
          <el-option label="成功" value="成功" />
          <el-option label="失败" value="失败" />
        </el-select>
      </el-form-item>
      <el-form-item label="操作时间">
        <el-date-picker
          v-model="dateRange"
          size="small"
          style="width: 240px;"
          value-format="yyyy-MM-dd"
          type="daterange"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
        ></el-date-picker>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="small" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="small" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-table ref="tables" v-loading="loading" :data="list" :default-sort="defaultSort" @sort-change="handleSortChange">
<!--      <el-table-column label="日志编号" align="center" prop="id" width="80" />-->
<!--      <el-table-column label="操作人员" align="center" prop="operator" width="100" :show-overflow-tooltip="true" />-->
      <el-table-column label="操作方法" align="center" prop="operationMethod" width="130">
        <template slot-scope="scope">
          <el-tag v-if="scope.row.operationMethod === '自动抄表断闸'" type="primary">自动抄表断闸</el-tag>
          <el-tag v-else-if="scope.row.operationMethod === '普通抄表'" type="success">普通抄表</el-tag>
          <el-tag v-else-if="scope.row.operationMethod === '批量写零'" type="info">批量写零</el-tag>
          <el-tag v-else-if="scope.row.operationMethod === '自动写表分合'" type="warning">自动写表分合</el-tag>
          <el-tag v-else-if="scope.row.operationMethod === '页面写表无分合'" type="">页面写表无分合</el-tag>
          <el-tag v-else-if="scope.row.operationMethod === '分合闸控制'" type="danger">分合闸控制</el-tag>
          <el-tag v-else-if="scope.row.operationMethod === '功率设置'" type="primary">功率设置</el-tag>
<!--          <el-tag v-else-if="scope.row.operationMethod === '批量写表'" type="success">批量写表</el-tag>-->
<!--          <el-tag v-else-if="scope.row.operationMethod === '批量分合闸'" type="warning">批量分合闸</el-tag>-->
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
  </div>
</template>

<script>
import {
  listMeterOperationLog,
  getMeterOperationLog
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
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      // 表格数据
      list: [],
      // 是否显示弹出层
      open: false,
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
        householdNumber: undefined,
        operationMethod: undefined,
        operationResult: undefined
      },
    };
  },
  created() {
    this.getList();
  },
  methods: {
    /** 查询电表操作日志列表 */
    getList() {
      this.loading = true;
      // 修复时间范围查询参数名称
      let params = this.addDateRange(this.queryParams, this.dateRange, 'OperationTime');
      listMeterOperationLog(params).then(response => {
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
      // 已移除多选功能，此方法保留但不执行任何操作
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
</style>
