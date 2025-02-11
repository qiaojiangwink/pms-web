<template>
      <div class="Jcommon-layout">
        <div class="Jcommon-layout-center">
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
				      <el-form-item label="设备号" prop="deviceNumber">
				        <el-input
				          v-model="queryParams.deviceNumber"
				          placeholder="请输入设备号"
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
					        <el-date-picker clearable size="small"
					          v-model="queryParams.lastConnectionTime"
					          type="date"
					          value-format="yyyy-MM-dd"
					          placeholder="选择最近连接时间">
					        </el-date-picker>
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
			<div class="Jcommon-layout-main Jflex-main">
				<div class="Jcommon-head">
				    <el-row :gutter="10" class="mb8">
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
				     <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
				 </div>

			    <JTable v-loading="loading" :data="devicesList" @selection-change="handleSelectionChange">
			      <el-table-column type="selection" width="55" align="center" />
				  <el-table-column label="最近连接时间" align="center" prop="id" />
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

			    <pagination
			      v-show="total>0"
			      :total="total"
			      :page.sync="queryParams.currentPage"
			      :limit.sync="queryParams.pageSize"
			      @pagination="getList"
			    />
			  </div>
		  </div>

    <!-- 添加或修改设备表对话框 -->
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
          <el-date-picker clearable size="small"
            v-model="form.lastConnectionTime"
            type="date"
            value-format="yyyy-MM-dd"
            placeholder="选择最近连接时间">
          </el-date-picker>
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

export default {
  name: "Devices",
  data() {
    return {
      // 遮罩层
      loading: true,
      // 导出遮罩层
      exportLoading: false,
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
      // 设备表表格数据
      devicesList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        currentPage: 1,
        pageSize: 10,
        ipAddress: null,
        portNumber: null,
        deviceNumber: null,
        status: null,
        lastConnectionTime: null
      },
      // 表单参数
      form: {},
      // 表单校验
      rules: {
      }
    };
  },
  created() {
    this.getList();
  },
  methods: {
    /** 查询设备表列表 */
    getList() {
      this.loading = true;
      listDevices(this.queryParams).then(response => {
        this.devicesList = response.data.list;
        this.total = response.data.pagination.total;
        this.loading = false;
      });
    },
    // 取消按钮
    cancel() {
      this.open = false;
      this.reset();
    },
    // 表单重置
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
    /** 搜索按钮操作 */
    handleQuery() {
      this.queryParams.currentPage = 1;
      this.getList();
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.resetForm("queryForm");
      this.handleQuery();
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.id)
      this.single = selection.length!==1
      this.multiple = !selection.length
    },
    /** 新增按钮操作 */
    handleAdd() {
      this.reset();
      this.open = true;
      this.title = "添加设备表";
    },
    /** 修改按钮操作 */
    handleUpdate(row) {
      this.reset();
      const id = row.id || this.ids
      getDevices(id).then(response => {
        this.form = response.data;
        this.open = true;
        this.title = "修改设备表";
      });
    },
    /** 提交按钮 */
    submitForm() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          if (this.form.id != null) {
            updateDevices(this.form).then(response => {
              this.$modal.msgSuccess("修改成功");
              this.open = false;
              this.getList();
            });
          } else {
            addDevices(this.form).then(response => {
              this.$modal.msgSuccess("新增成功");
              this.open = false;
              this.getList();
            });
          }
        }
      });
    },
    /** 删除按钮操作 */
    handleDelete(row) {
      const ids = row.id || this.ids;
      this.$modal.confirm('是否确认删除设备表编号为"' + ids + '"的数据项？').then(function() {
        return delDevices(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("删除成功");
      }).catch(() => {});
    },
    /** 导出按钮操作 */
    handleExport() {
      const queryParams = this.queryParams;
      this.$modal.confirm('是否确认导出所有设备表数据项？').then(() => {
        this.exportLoading = true;
        return exportDevices(queryParams);
      }).then(response => {
        this.$download.name(response.msg);
        this.exportLoading = false;
      }).catch(() => {});
    }
  }
};
</script>
