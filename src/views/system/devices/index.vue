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
            <JTable
              v-loading="loading"
              :data="devicesList"
              @selection-change="handleSelectionChange"
              ref="deviceTable"
            >
              <el-table-column type="selection" width="55" align="center" :selectable="() => devicesList.length > 0" />
              <el-table-column label="ip地址" align="center" prop="ipAddress" />
              <el-table-column label="端口号" align="center" prop="portNumber" />
              <el-table-column label="设备号" align="center" prop="deviceNumber" />
              <el-table-column label="状态" align="center" prop="status" />
              <el-table-column label="最近连接时间" align="center" prop="lastConnectionTime" width="180">
                <template slot-scope="scope">
                  <span>{{ parseTime(scope.row.lastConnectionTime, '{y}-{m}-{d}') }}</span>
                </template>
              </el-table-column>
              <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
                <template slot-scope="scope">
                  <el-button
                    size="mini"
                    type="text"
                    icon="el-icon-edit"
                    @click="handleUpdate(scope.row)"
                    v-hasPermi="['system:devices:edit']"
                  >修改</el-button>
                  <el-button
                    size="mini"
                    type="text"
                    icon="el-icon-delete"
                    @click="handleDelete(scope.row)"
                    v-hasPermi="['system:devices:remove']"
                  >删除</el-button>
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
              ref="metersTable"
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
import { listDevices, getDevices, delDevices, addDevices, updateDevices, exportDevices, getDeviceBoundMeters, bindDeviceMeters } from "@/api/system/devices";
import { listElectricMeters } from "@/api/system/electricMeters";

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
      boundMeters: [],
      selectedDevice: null,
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
      rules: {
        ipAddress: [
          { required: true, message: "ip地址不能为空", trigger: "blur" }
        ],
        portNumber: [
          { required: true, message: "端口号不能为空", trigger: "blur" }
        ],
        deviceNumber: [
          { required: true, message: "设备号不能为空", trigger: "blur" }
        ],
        status: [
          { required: true, message: "状态不能为空", trigger: "blur" }
        ]
      }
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
    handleAdd() {
      this.reset();
      this.open = true;
      this.title = "添加设备";
    },
    handleUpdate(row) {
      this.reset();
      const id = row.id || this.ids[0];
      getDevices(id).then(response => {
        this.form = response.data;
        this.open = true;
        this.title = "修改设备";
      });
    },
    handleDelete(row) {
      const ids = row.id || this.ids;
      this.$confirm('是否确认删除设备编号为"' + ids + '"的数据项?', "警告", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        return delDevices(ids);
      }).then(() => {
        this.getList();
        this.$message.success("删除成功");
      }).catch(() => {});
    },
    handleExport() {
      this.exportLoading = true;
      exportDevices(this.queryParams).then(response => {
        this.download(response.msg);
        this.exportLoading = false;
      });
    },
    reset() {
      this.form = {
        id: null,
        ipAddress: null,
        portNumber: null,
        deviceNumber: null,
        status: null,
        lastConnectionTime: null
      };
      this.resetForm("form");
    },
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.id);
      this.selectedDevice = selection.length > 0 ? selection[0] : null;
      this.single = selection.length !== 1;
      this.multiple = !selection.length;

      if (this.selectedDevice) {
        this.getMeters();
        this.getBoundMeters();
      } else {
        this.metersList = [];
        this.boundMeters = [];
        this.selectedMeters = [];
      }
    },
    handleSelectionChangeMeters(selection) {
      this.selectedMeters = selection.map(item => item.meterNumber);
    },
    getBoundMeters() {
      if (!this.selectedDevice) return;

      // 调用获取设备绑定的电表号的 API
      getDeviceBoundMeters(this.selectedDevice.deviceNumber).then(response => {
        console.log("后端返回的完整响应数据:", response);  // 打印完整响应数据
        console.log("响应数据的 meterNumbers 字段:", response.meterNumbers);  // 打印 meterNumbers 字段

        if (response && response.meterNumbers) {
          const meterNumbers = response.meterNumbers.split(',').map(item => {
            return item.trim();  // 移除可能存在的空格
          });

          console.log("拆分后的电表号数组:", meterNumbers);  // 打印拆分后的数组

          this.boundMeters = meterNumbers;

          // 在表格中选中已绑定的电表
          this.$nextTick(() => {
            console.log("nextTick 执行开始");
            const table = this.$refs.metersTable;
            if (table) {
              table.clearSelection();

              // 遍历电表列表，选中已绑定的电表
              this.metersList.forEach(row => {
                // 确保电表号与拆分后的数组进行匹配
                if (this.boundMeters.includes(row.meterNumber)) {
                  table.toggleRowSelection(row, true);  // 选中已绑定的电表
                  console.log("选中的电表号:", row.meterNumber);  // 打印选中的电表号
                }
              });
            } else {
              console.log("没有找到表格组件");
            }
            console.log("nextTick 执行结束");
          });
        } else {
          console.log("未查询到绑定的电表，进行新增绑定操作");
          this.boundMeters = [];
        }
      }).catch(error => {
        console.error("获取绑定的电表号失败:", error);
      });
    },

// 获取电表号列表并自动选中已绑定的电表号
    getMeters() {
      if (!this.selectedDevice) return;

      this.loadingMeters = true;
      listElectricMeters(this.meterQueryParams).then(response => {
        console.log("电表列表加载成功，返回的数据:", response);
        this.metersList = response.data.list;
        this.loadingMeters = false;

        console.log("加载的电表列表:", this.metersList);

        this.$nextTick(() => {
          console.log("nextTick 执行开始");

          const table = this.$refs.metersTable;  // 获取电表列表的引用
          if (table) {
            console.log("找到表格组件");
            table.clearSelection();

            this.metersList.forEach(row => {
              // 比对电表号与绑定的电表号
              if (this.boundMeters.includes(row.meterNumber)) {
                table.toggleRowSelection(row, true); // 选中已绑定的电表
                console.log("选中的电表号:", row.meterNumber);
              }
            });
          } else {
            console.log("没有找到表格组件，或者没有绑定的电表");
          }
          console.log("nextTick 执行结束");
        });
      }).catch(() => {
        this.$message.error("获取电表号列表失败");
      });
    }

    ,

    handleMeterQuery() {
      this.getMeters();
    },

    // 保存绑定（包括新增或修改）
    saveBinding() {
      if (!this.selectedDevice) {
        this.$message.warning("请先选择一个设备");
        return;
      }
      if (this.selectedMeters.length === 0) {
        this.$message.warning("请至少选择一个电表");
        return;
      }

      // 将选中的电表号数组转换为逗号分隔的字符串
      const meterNumbers = this.selectedMeters.join(',');

      // 判断是新增还是修改操作
      if (this.boundMeters.length > 0) {
        // 如果已有绑定的电表号，则为修改操作
        this.$confirm('当前设备已经绑定电表，是否修改绑定？', '修改绑定', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          // 调用后端的修改接口
          bindDeviceMeters(this.selectedDevice.deviceNumber, meterNumbers).then(() => {
            this.$message.success("绑定修改成功");
            this.getBoundMeters();  // 重新获取绑定信息
          }).catch(() => {
            this.$message.error("绑定修改失败");
          });
        });
      } else {
        // 如果没有绑定的电表号，则为新增绑定操作
        bindDeviceMeters(this.selectedDevice.deviceNumber, meterNumbers).then(() => {
          this.$message.success("绑定成功");
          this.getBoundMeters();  // 重新获取绑定信息
        }).catch(() => {
          this.$message.error("绑定失败");
        });
      }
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
