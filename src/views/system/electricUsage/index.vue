<template>
  <div class="Jcommon-layout">
    <div class="Jcommon-layout-center">
      <!-- 查询条件 -->
      <el-row class="Jcommon-search-box" :gutter="16">
        <el-form :model="queryParams" ref="queryForm" v-show="showSearch">
          <el-col :span="4">
            <el-form-item label="门牌号" prop="address">
              <el-input
                v-model="queryParams.address"
                placeholder="请输入门牌号（支持模糊查询）"
                clearable
                size="small"
                @keyup.enter.native="handleQuery"
              />
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="电表类型" prop="meterType">
              <MeterTypeSelector
                v-model="queryParams.meterType"
                placeholder="请选择电表类型"
                size="small"
                @change="handleMeterTypeChange"
              />
            </el-form-item>
          </el-col>
          <el-col :span="3">
            <el-form-item label="户号" prop="householdNumber">
              <el-input
                v-model="queryParams.householdNumber"
                placeholder="请输入户号"
                clearable
                size="small"
                @keyup.enter.native="handleQuery"
              />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="记录日期" prop="recordDate">
              <el-date-picker
                v-model="queryParams.recordDate"
                type="daterange"
                size="small"
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                format="yyyy-MM-dd"
                value-format="yyyy-MM-dd"
                @change="handleDateChange"
              />
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item>
              <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
              <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
              <el-button
                type="warning"
                plain
                icon="el-icon-download"
                size="mini"
                :disabled="!canExport"
                @click="handleExport"
              >导出</el-button>
            </el-form-item>
          </el-col>
        </el-form>
      </el-row>

      <div class="Jcommon-layout-main Jflex-main">
        <!-- 统计卡片 -->
        <el-row :gutter="20" class="mb20">
          <el-col :span="6">
            <el-card class="stats-card">
              <div class="stats-content">
                <div class="stats-icon" style="background: #409EFF;">
                  <i class="el-icon-data-line"></i>
                </div>
                <div class="stats-info">
                  <div class="stats-title">总用电量</div>
                  <div class="stats-value">{{ formatNumber(statsData.totalUsage) || 0 }} kWh</div>
                </div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card class="stats-card">
              <div class="stats-content">
                <div class="stats-icon" style="background: #67C23A;">
                  <i class="el-icon-shopping-cart-2"></i>
                </div>
                <div class="stats-info">
                  <div class="stats-title">总购电量</div>
                  <div class="stats-value">{{ formatNumber(statsData.totalPurchase) || 0 }} kWh</div>
                </div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card class="stats-card">
              <div class="stats-content">
                <div class="stats-icon" style="background: #E6A23C;">
                  <i class="el-icon-pie-chart"></i>
                </div>
                <div class="stats-info">
                  <div class="stats-title">平均日用电</div>
                  <div class="stats-value">{{ formatNumber(statsData.avgDailyUsage) || 0 }} kWh</div>
                </div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card class="stats-card">
              <div class="stats-content">
                <div class="stats-icon" style="background: #F56C6C;">
                  <i class="el-icon-document"></i>
                </div>
                <div class="stats-info">
                  <div class="stats-title">记录总数</div>
                  <div class="stats-value">{{ statsData.recordCount || 0 }}</div>
                </div>
              </div>
            </el-card>
          </el-col>
        </el-row>

        <!-- 数据表格 -->
        <JTable v-loading="loading" :data="usageList" @selection-change="handleSelectionChange">
          <template slot="empty">
            <el-empty description="暂无用电记录数据" />
          </template>
          <el-table-column type="selection" width="55" align="center" />
          <el-table-column label="门牌号" align="center" prop="address" width="180" />
          <el-table-column label="电表类型" align="center" prop="meterType" width="150" />
          <el-table-column label="户号" align="center" prop="householdNumber" width="80" />
          <el-table-column label="记录日期" align="center" prop="recordDate" width="120" />
          <el-table-column label="前日剩余" align="center" prop="previousRemaining" width="100">
            <template slot-scope="scope">
              <span v-if="scope.row.previousRemaining !== null">{{ formatNumber(scope.row.previousRemaining) }} kWh</span>
              <span v-else class="text-muted">-</span>
            </template>
          </el-table-column>
          <el-table-column label="当日购电" align="center" prop="dailyPurchasePower" width="100">
            <template slot-scope="scope">
              <span v-if="scope.row.dailyPurchasePower && scope.row.dailyPurchasePower > 0" class="text-success">{{ formatNumber(scope.row.dailyPurchasePower) }} kWh</span>
              <span v-else class="text-muted">0 kWh</span>
            </template>
          </el-table-column>
          <el-table-column label="当日剩余" align="center" prop="remainingPower" width="100">
            <template slot-scope="scope">
              <span v-if="scope.row.remainingPower !== null">{{ formatNumber(scope.row.remainingPower) }} kWh</span>
              <span v-else class="text-muted">-</span>
            </template>
          </el-table-column>
          <el-table-column label="当日用电" align="center" prop="dailyUsage" width="100">
            <template slot-scope="scope">
              <span v-if="scope.row.dailyUsage !== null" class="text-primary">{{ formatNumber(scope.row.dailyUsage) }} kWh</span>
              <span v-else class="text-muted">-</span>
            </template>
          </el-table-column>
          <el-table-column label="备注" align="center" prop="remark" show-overflow-tooltip />
          <el-table-column label="创建时间" align="center" prop="createTime" width="160">
            <template slot-scope="scope">
              <span>{{ parseTime(scope.row.createTime) }}</span>
            </template>
          </el-table-column>
          <el-table-column label="操作" align="center" class-name="small-padding fixed-width" width="120">
            <template slot-scope="scope">
              <el-button
                size="mini"
                type="text"
                icon="el-icon-view"
                @click="handleView(scope.row)"
              >查看</el-button>
            </template>
          </el-table-column>
        </JTable>

        <!-- 分页 -->
        <pagination
          v-show="total>0"
          :total="total"
          :page.sync="queryParams.pageNum"
          :limit.sync="queryParams.pageSize"
          :page-sizes="pageSizes"
          @pagination="getList"
        />
      </div>
    </div>

    <!-- 查看详情对话框 -->
    <el-dialog title="用电记录详情" :visible.sync="detailVisible" width="600px" append-to-body>
      <el-descriptions :column="2" border>
        <el-descriptions-item label="门牌号">{{ detailData.address }}</el-descriptions-item>
        <el-descriptions-item label="电表类型">{{ detailData.meterType }}</el-descriptions-item>
        <el-descriptions-item label="户号">{{ detailData.householdNumber }}</el-descriptions-item>
        <el-descriptions-item label="记录日期">{{ detailData.recordDate }}</el-descriptions-item>
        <el-descriptions-item label="前日剩余电量">
          <span v-if="detailData.previousRemaining !== null">{{ formatNumber(detailData.previousRemaining) }} kWh</span>
          <span v-else class="text-muted">未记录</span>
        </el-descriptions-item>
        <el-descriptions-item label="当日购电量">
          <span class="text-success">{{ formatNumber(detailData.dailyPurchasePower) || 0 }} kWh</span>
        </el-descriptions-item>
        <el-descriptions-item label="当日剩余电量">
          <span v-if="detailData.remainingPower !== null">{{ formatNumber(detailData.remainingPower) }} kWh</span>
          <span v-else class="text-muted">未记录</span>
        </el-descriptions-item>
        <el-descriptions-item label="当日用电量">
          <span v-if="detailData.dailyUsage !== null" class="text-primary">{{ formatNumber(detailData.dailyUsage) }} kWh</span>
          <span v-else class="text-muted">未计算</span>
        </el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ detailData.remark || '无' }}</el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ parseTime(detailData.createTime) }}</el-descriptions-item>
        <el-descriptions-item label="更新时间">{{ parseTime(detailData.updateTime) }}</el-descriptions-item>
      </el-descriptions>
      <div slot="footer" class="dialog-footer">
        <el-button @click="detailVisible = false">关 闭</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { listElectricUsage, getElectricUsage, getElectricUsageStats, exportElectricUsage, getMeterTypeList, getMeterTypeTree } from "@/api/system/electricUsage";
import { parseTime } from '@/utils';
import MeterTypeSelector from '@/components/MeterTypeSelector';

export default {
  name: "ElectricUsage",
  components: {
    MeterTypeSelector
  },
  data() {
    return {
      // 遮罩层
      loading: true,
      // 选中数组
      ids: [],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple: true,
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      // 用电记录表格数据
      usageList: [],
      // 电表类型列表
      meterTypeList: [],
      // 统计数据
      statsData: {
        totalUsage: 0,
        totalPurchase: 0,
        avgDailyUsage: 0,
        recordCount: 0
      },
      // 查看详情
      detailVisible: false,
      detailData: {},
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 20,
        address: null,
        meterType: null,
        queryType: 'exact', // 查询类型：fuzzy(模糊) 或 exact(精准)
        householdNumber: null,
        recordDate: null
      },
      // 分页选项
      pageSizes: [20, 50, 100, 200],
    };
  },
  computed: {
    // 计算是否可以导出
    canExport() {
      // 检查是否选择了时间段
      const hasTimeRange = this.queryParams.recordDate && this.queryParams.recordDate.length === 2;

      // 检查门牌号是否唯一
      const uniqueAddresses = [...new Set(this.usageList.map(item => item.address))];
      const hasUniqueAddress = uniqueAddresses.length === 1;

      return hasTimeRange && hasUniqueAddress && this.usageList.length > 0;
    }
  },
  created() {
    // 设置默认查询最近7天
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 7);
    this.queryParams.recordDate = [
      this.formatDate(startDate),
      this.formatDate(endDate)
    ];

    this.getList();
    this.getMeterTypeList();
    this.getStatsData();
  },
  methods: {
    /** 查询用电记录列表 */
    getList() {
      this.loading = true;
      const params = { ...this.queryParams };
      if (params.recordDate && params.recordDate.length === 2) {
        params.startDate = params.recordDate[0];
        params.endDate = params.recordDate[1];
        delete params.recordDate;
      }
      listElectricUsage(params).then(response => {
        this.usageList = response.rows || [];
        this.total = response.total || 0;
        this.loading = false;
      }).catch(error => {
        console.error('获取用电记录失败:', error);
        this.usageList  = [];
        this.total = 0;
        this.loading = false;
        this.$modal.msgError('获取用电记录失败，请稍后重试');
      });
    },
    /** 获取电表类型列表 */
    getMeterTypeList() {
      getMeterTypeList().then(response => {
        this.meterTypeList = response.data || [];
      }).catch(error => {
        console.error('获取电表类型列表失败:', error);
        this.meterTypeList = [];
      });
    },
    /** 获取统计数据 */
    getStatsData() {
      const params = { ...this.queryParams };
      if (params.recordDate && params.recordDate.length === 2) {
        params.startDate = params.recordDate[0];
        params.endDate = params.recordDate[1];
        delete params.recordDate;
      }
      getElectricUsageStats(params).then(response => {
        this.statsData = {
          totalUsage: response.totalUsage || 0,
          totalPurchase: response.totalPurchase || 0,
          avgDailyUsage: response.avgDailyUsage || 0,
          recordCount: response.recordCount || 0
        };
      }).catch(error => {
        console.error('获取统计数据失败:', error);
        this.statsData = {
          totalUsage: 0,
          totalPurchase: 0,
          avgDailyUsage: 0,
          recordCount: 0
        };
      });
    },
    /** 搜索按钮操作 */
    handleQuery() {
      this.queryParams.pageNum = 1;
      this.getList();
      this.getStatsData();
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.resetForm("queryForm");
      this.handleQuery();
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.id);
      this.single = selection.length !== 1;
      this.multiple = !selection.length;
    },
    /** 查看详情 */
    handleView(row) {
      this.detailData = { ...row };
      this.detailVisible = true;
    },
    /** 导出按钮操作 */
    handleExport() {
      if (!this.canExport) {
        this.$modal.msgWarning('请选择时间段，确保查询结果中门牌号唯一且有数据后再导出');
        return;
      }

      // 导出前先搜索，确保数据是最新的
      this.handleQuery();

      this.$nextTick(() => {
        if (!this.canExport) {
          this.$modal.msgWarning('当前查询条件不满足导出要求');
          return;
        }

        // 构建导出参数
        const params = {
          address: this.queryParams.address,
          meterType: this.queryParams.meterType,
          queryType: this.queryParams.queryType,
          householdNumber: this.queryParams.householdNumber
        };

        // 处理时间参数
        if (this.queryParams.recordDate && this.queryParams.recordDate.length === 2) {
          params.startDate = this.queryParams.recordDate[0];
          params.endDate = this.queryParams.recordDate[1];
        }

        this.$modal.confirm('是否确认导出用电记录数据？').then(() => {
          this.exportLoading = true;
          return exportElectricUsage(params);
        }).then(response => {
          // 处理文件下载
          const blob = new Blob([response], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
          const url = window.URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;

          // 生成文件名
          let fileName = '用电记录数据';
          if (params.address) {
            fileName = params.address.replace(/\//g, '-');
          }
          if (params.startDate && params.endDate) {
            fileName += `_${params.startDate}到${params.endDate}`;
          }
          fileName += '.xlsx';

          link.download = fileName;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          window.URL.revokeObjectURL(url);

          this.$modal.msgSuccess('导出成功');
          this.exportLoading = false;
        }).catch(() => {
          this.exportLoading = false;
        });
      });
    },

    /** 电表类型选择变化处理 */
    handleMeterTypeChange(value, queryType) {
      console.log('选中的值:', value, '查询类型:', queryType);

      // 直接使用选中的值
      this.queryParams.meterType = value;

      // 保存查询类型
      // queryType: 'fuzzy' 表示父类模糊查询，'exact' 表示子类精准查询
      this.queryParams.queryType = queryType;
    },

    /** 日期选择变化处理 */
    handleDateChange(value) {
      // 日期变化时自动触发查询
      if (value && value.length === 2) {
        this.handleQuery();
      }
    },

    /** 格式化数字显示 */
    formatNumber(value) {
      if (value === null || value === undefined) return '-';
      // 保留两位小数
      return parseFloat(value).toFixed(2);
    },

    /** 格式化日期为 yyyy-MM-dd */
    formatDate(date) {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    }
  }
};
</script>

<style scoped>
.stats-card {
  margin-bottom: 20px;
}

.stats-content {
  display: flex;
  align-items: center;
  padding: 10px;
}

.stats-icon {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 15px;
}

.stats-icon i {
  font-size: 24px;
  color: white;
}

.stats-info {
  flex: 1;
}

.stats-title {
  font-size: 14px;
  color: #666;
  margin-bottom: 5px;
}

.stats-value {
  font-size: 24px;
  font-weight: bold;
  color: #333;
}

.text-success {
  color: #67C23A;
}

.text-primary {
  color: #409EFF;
}

.text-muted {
  color: #999;
}

.mb20 {
  margin-bottom: 20px;
}
</style>
