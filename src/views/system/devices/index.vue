<template>
  <div class="Jcommon-layout">
    <div class="Jcommon-layout-center">
      <!-- 第一排：搜索区域 -->
      <el-row class="Jcommon-search-box" :gutter="16">
        <el-form :model="queryParams" ref="queryForm" v-show="showSearch">
          <el-col :span="4">
            <el-form-item label="ip地址" prop="ipAddress">
              <el-input
                v-model="queryParams.ipAddress"
                placeholder="请输入ip地址"
                clearable
                size="small"
                @keyup.enter.native="handleQuery"
              />
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="端口号" prop="portNumber">
              <el-input
                v-model="queryParams.portNumber"
                placeholder="请输入端口号"
                clearable
                size="small"
                @keyup.enter.native="handleQuery"
              />
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="状态" prop="status">
              <el-input
                v-model="queryParams.status"
                placeholder="请输入状态"
                clearable
                size="small"
                @keyup.enter.native="handleQuery"
              />
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="最近连接时间" prop="lastConnectionTime">
              <el-date-picker
                clearable
                size="small"
                v-model="queryParams.lastConnectionTime"
                type="date"
                value-format="yyyy-MM-dd"
                placeholder="选择最近连接时间"
              />
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item>
              <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
              <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
            </el-form-item>
          </el-col>
        </el-form>
      </el-row>

      <!-- 第二排：操作按钮区域 -->
      <el-row class="button-row" :gutter="10">
        <el-col :span="1.5">
          <el-button
            type="primary"
            plain
            icon="el-icon-plus"
            size="mini"
            @click="handleAdd"
            v-hasPermi="['system:devices:add']"
          >新增</el-button>
        </el-col>
        <el-col :span="1.5">
          <el-button
            type="success"
            plain
            icon="el-icon-edit"
            size="mini"
            :disabled="single"
            @click="handleUpdate"
            v-hasPermi="['system:devices:edit']"
          >修改</el-button>
        </el-col>
        <el-col :span="1.5">
          <el-button
            type="danger"
            plain
            icon="el-icon-delete"
            size="mini"
            :disabled="multiple"
            @click="handleDelete"
            v-hasPermi="['system:devices:remove']"
          >删除</el-button>
        </el-col>
        <el-col :span="1.5">
          <el-button
            type="warning"
            plain
            icon="el-icon-download"
            size="mini"
            :loading="exportLoading"
            @click="handleExport"
            v-hasPermi="['system:devices:export']"
          >导出</el-button>
        </el-col>
      </el-row>

      <!-- 第三排：左右分栏区域 -->
      <div class="split-container">
        <!-- 左侧：设备表格（80%） -->
        <div class="left-pane">
          <div class="table-container">
            <JTable v-loading="loading" :data="devicesList" @selection-change="handleSelectionChange">
              <el-table-column type="selection" width="55" align="center" />
              <el-table-column label="ip地址" align="center" prop="ipAddress" />
              <el-table-column label="端口号" align="center" prop="portNumber" />
              <el-table-column label="设备号" align="center" prop="deviceNumber" />
              <el-table-column label="状态" align="center" prop="status" />
              <el-table-column label="最近连接时间" align="center" prop="lastConnectionTime" width="180">
                <template slot-scope="scope">
                  <span>{{ parseTime(scope.row.lastConnectionTime, '{y}-{m}-{d}') }}</span>
                </template>
              </el-table-column>
            </JTable>
          </div>
          <!-- 分页容器 -->
          <div class="pagination-container">
            <pagination
              v-show="total > 0"
              :total="total"
              :page.sync="queryParams.currentPage"
              :limit.sync="queryParams.pageSize"
              @pagination="getList"
            />
          </div>
        </div>

        <!-- 右侧：电表号列表（20%），搜索框和按钮放在一排 -->
        <div class="right-pane">
          <el-row class="Jcommon-search-box" :gutter="16">
            <el-col :span="16">
              <el-form :model="meterQueryParams" ref="meterQueryForm" style="display: flex; align-items: center;">
                <el-form-item label="电表号" prop="meterNumber" style="flex: 1;">
                  <el-input
                    v-model="meterQueryParams.meterNumber"
                    placeholder="请输入电表号"
                    clearable
                    size="small"
                    @keyup.enter.native="handleMeterQuery"
                  />
                </el-form-item>
              </el-form>
            </el-col>
            <el-col :span="4">
              <el-button type="primary" icon="el-icon-search" size="mini" @click="handleMeterQuery">查询</el-button>
            </el-col>
          </el-row>

          <!-- 电表号表格 -->
          <div class="table-container" v-if="selectedDevice">
            <el-table
              v-loading="loadingMeters"
              :data="metersList"
              border
              style="width: 100%;"
              @selection-change="handleSelectionChangeMeters"
            >
              <el-table-column type="selection" width="55" align="center" />
              <el-table-column label="电表号" prop="meterNumber" width="240" align="center" />
            </el-table>
          </div>

          <!-- 保存绑定按钮 -->
          <el-button
            type="primary"
            size="mini"
            :disabled="selectedMeters.length === 0"
            @click="saveBinding"
            icon="el-icon-plus"
          >
            保存绑定
          </el-button>
        </div>
      </div>
    </div>

    <!-- 添加或修改设备对话框 -->
    <el-dialog :title="title" :visible.sync="open" width="500px" append-to-body :close-on-click-modal="false">
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="ip地址" prop="ipAddress">
          <el-input v-model="form.ipAddress" placeholder="请输入ip地址" />
        </el-form-item>
        <el-form-item label="端口号" prop="portNumber">
          <el-input v-model="form.portNumber" placeholder="请输入端口号" />
        </el-form-item>
        <el-form-item label="设备号" prop="deviceNumber">
          <el-input v-model="form.deviceNumber" placeholder="请输入设备号" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-input v-model="form.status" placeholder="请输入状态" />
        </el-form-item>
        <el-form-item label="最近连接" prop="lastConnectionTime">
          <el-date-picker
            clearable
            size="small"
            v-model="form.lastConnectionTime"
            type="date"
            value-format="yyyy-MM-dd"
            placeholder="选择最近连接时间"
          />
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="submitForm">确 定</el-button>
        <el-button @click="cancel">取 消</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { listDevices, getDevices, delDevices, addDevices, updateDevices, exportDevices } from "@/api/system/devices";
import { listElectricMeters, bindDeviceMeters } from "@/api/system/electricMeters";

export default {
  name: "Devices",
  data() {
    return {
      loading: true,
      exportLoading: false,
      loadingMeters: false,
      ids: [],
      single: true,
      multiple: true,
      showSearch: true,
      total: 0,
      devicesList: [],
      metersList: [],
      selectedMeters: [],
      selectedDevice: null, // 选中的设备
      title: "",
      open: false,
      queryParams: {
        currentPage: 1,
        pageSize: 10,
        ipAddress: null,
        portNumber: null,
        deviceNumber: null,
        status: null,
        lastConnectionTime: null
      },
      meterQueryParams: {
        meterNumber: ""
      },
      form: {},
      rules: {}
    };
  },
  created() {
    this.getList();
    this.getMeters();
  },
  methods: {
    getList() {
      this.loading = true;
      listDevices(this.queryParams).then(response => {
        this.devicesList = response.data.list;
        this.total = response.data.pagination.total;
        this.loading = false;
      });
    },
    handleQuery() {
      this.queryParams.currentPage = 1;
      this.getList();
    },
    resetQuery() {
      this.resetForm("queryForm");
      this.handleQuery();
    },
    handleSelectionChange(selection) {
      this.selectedDevice = selection.length > 0 ? selection[0] : null;
      if (this.selectedDevice) {
        this.getMeters();
      } else {
        this.metersList = [];
      }
    },
    handleSelectionChangeMeters(selection) {
      this.selectedMeters = selection.map(item => item.meterNumber);
    },
    getMeters() {
      if (!this.selectedDevice) return;
      this.loadingMeters = true;
      listElectricMeters(this.meterQueryParams).then(response => {
        this.metersList = response.data.list;
        this.loadingMeters = false;
      });
    },
    saveBinding() {
      if (this.selectedMeters.length === 0) {
        this.$message.warning("请至少选择一个电表");
        return;
      }
      const deviceId = this.selectedDevice.id;
      bindDeviceMeters(deviceId, this.selectedMeters).then(() => {
        this.$message.success("绑定成功！");
        this.selectedMeters = [];
      });
    },
    submitForm() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          if (this.form.id != null) {
            updateDevices(this.form).then(() => {
              this.$message.success("修改成功");
              this.open = false;
              this.getList();
            });
          } else {
            addDevices(this.form).then(() => {
              this.$message.success("新增成功");
              this.open = false;
              this.getList();
            });
          }
        }
      });
    },
    cancel() {
      this.open = false;
      this.reset();
    }
  }
};
</script>

<style scoped>
.split-container {
  display: flex;
  margin-top: 20px;
  min-height: 650px;
}
.left-pane {
  flex: 8;
  display: flex;
  flex-direction: column;
  min-height: 100%;
}
.table-container {
  flex: 1;
  overflow-y: auto;
}
.pagination-container {
  margin-top: 10px;
  text-align: right;
}
.right-pane {
  margin-top: -72px;
  flex: 2;
  padding-left: 20px;
  display: flex;
  flex-direction: column;
  min-height: 100%;
}
.Jcommon-layout {
  background-color: white;
}
</style>
