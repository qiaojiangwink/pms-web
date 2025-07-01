<template>
      <div class="Jcommon-layout">
        <div class="Jcommon-layout-center">
            <el-row class="Jcommon-search-box" :gutter="16">
    			<el-form :model="queryParams" ref="queryForm" v-show="showSearch">
					<el-col :span="6">
				      <el-form-item label="任务名称" prop="jobName">
				        <el-input
				          v-model="queryParams.jobName"
				          placeholder="请输入任务名称"
				          clearable
				          size="small"
				          @keyup.enter.native="handleQuery"
				        />
				      </el-form-item>
				     </el-col>
					  <el-col :span="6">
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
				          v-hasPermi="['system:ZDCB:add']"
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
				          v-hasPermi="['system:ZDCB:edit']"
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
				          v-hasPermi="['system:ZDCB:remove']"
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
				          v-hasPermi="['system:ZDCB:export']"
				        >导出</el-button>
				      </el-col>

				    </el-row>
				     <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
				 </div>

			    <JTable v-loading="loading" :data="ZDCBList" @selection-change="handleSelectionChange">
			      <el-table-column type="selection" width="55" align="center" />
				  <el-table-column label="id" align="center" prop="id" />
  				  <el-table-column label="任务名称" align="center" prop="jobName" />
            <el-table-column label="自动开启状态" align="center">
              <template slot-scope="scope">
                <el-switch
                  :value="scope.row.autoSwitchEnabled === 1"
                  disabled

                />
              </template>
            </el-table-column>

            <el-table-column label="电闸开启状态" align="center">
              <template slot-scope="scope">
                <el-switch
                  :value="scope.row.jobStatus === 1"
                  disabled

                />
              </template>
            </el-table-column>

            <el-table-column label="限电度数" align="center" prop="powerThreshold" />
            <el-table-column label="执行时间" align="center" prop="executionTime" />
  				  <el-table-column label="备注1" align="center" prop="remark1" />
  				  <el-table-column label="备注2" align="center" prop="remark2" />
			      <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
			        <template slot-scope="scope">
			          <el-button
			            size="mini"
			            type="text"
			            icon="el-icon-edit"
			            @click="handleUpdate(scope.row)"
			            v-hasPermi="['system:ZDCB:edit']"
			          >修改</el-button>
			          <el-button
			            size="mini"
			            type="text"
			            icon="el-icon-delete"
			            @click="handleDelete(scope.row)"
			            v-hasPermi="['system:ZDCB:remove']"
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

    <!-- 添加或修改自动任务对话框 -->
    <el-dialog :title="title" :visible.sync="open" width="500px" append-to-body :close-on-click-modal="false">
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="任务名称" prop="jobName">
          <el-input v-model="form.jobName" placeholder="请输入任务名称" />
        </el-form-item>
        <el-form-item label="自动状态" prop="autoSwitchEnabled">
          <el-switch
            v-model="form.autoSwitchEnabled"
            :active-value="1"
            :inactive-value="0"
            active-text="开启"
            inactive-text="关闭"
          />
        </el-form-item>
        <el-form-item label="电闸状态" prop="jobStatus">
          <el-switch
            v-model="form.jobStatus"
            :active-value="1"
            :inactive-value="0"
            active-text="开启"
            inactive-text="关闭"
          />
        </el-form-item>
        <el-form-item label="限电度数" prop="powerThreshold">
          <el-input v-model="form.powerThreshold" placeholder="请输入限电度数" />
        </el-form-item>
        <el-form-item label="执行时间" prop="executionTime">
          <el-time-picker
            v-model="form.executionTime"
            format="HH:mm"
            value-format="HH:mm"
            placeholder="请选择执行时间"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="备注1" prop="remark1">
          <el-input v-model="form.remark1" placeholder="请输入备注1" />
        </el-form-item>
        <el-form-item label="备注2" prop="remark2">
          <el-input v-model="form.remark2" placeholder="请输入备注2" />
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
import { listZDCB, getZDCB, delZDCB, addZDCB, updateZDCB, exportZDCB } from "@/api/system/ZDCB";

export default {
  name: "ZDCB",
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
      // 自动任务表格数据
      ZDCBList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        currentPage: 1,
        pageSize: 10,
        jobName: null,
        autoSwitchEnabled: null,
        jobStatus: null,
        powerThreshold: null,
        remark1: null,
        remark2: null
      },
      // 表单参数
      form: {},
      // 表单校验
      rules: {
        jobName: [
          { required: true, message: "任务名称不能为空", trigger: "blur" }
        ],
      }
    };
  },
  created() {
    this.getList();
  },
  methods: {
    /** 查询自动任务列表 */
    getList() {
      this.loading = true;
      listZDCB(this.queryParams).then(response => {
        this.ZDCBList = response.data;  // Assign the data to ZDCBList
        this.total = response.data.length;  // Set total count, it's based on the length of the returned data
        this.loading = false;  // Hide the loading spinner
      }).catch(error => {
        this.loading = false;  // Ensure loading is turned off even in case of error
        console.error("Error fetching data:", error);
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
        jobName: null,
        autoSwitchEnabled: 0,  // 默认关闭
        jobStatus: 0,  // 默认关闭
        powerThreshold: null,
        executionTime: null,  // 执行时间
        remark1: null,
        remark2: null
      };
      this.resetForm("form");
    }
    ,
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
      this.title = "添加自动任务";
    },
    /** 修改按钮操作 */
    handleUpdate(row) {
      this.reset(); // 重置表单
      const id = row.id || this.ids;
      getZDCB(id).then(response => {
        this.open = true;  // 提前打开弹窗
        this.title = "修改自动任务";
        this.$nextTick(() => {
          this.form = { ...response.data };  // 延迟赋值确保 switch 渲染后更新状态
        });
      }).catch(error => {
        console.error("Error fetching data:", error);
      });
    }

    ,
    /** 提交按钮 */
    submitForm() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          if (this.form.id != null) {
            updateZDCB(this.form).then(response => {
              this.$modal.msgSuccess("修改成功");
              this.open = false;
              this.getList();
            });
          } else {
            addZDCB(this.form).then(response => {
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
      this.$modal.confirm('是否确认删除自动任务编号为"' + ids + '"的数据项？').then(function() {
        return delZDCB(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("删除成功");
      }).catch(() => {});
    },
    /** 导出按钮操作 */
    handleExport() {
      const queryParams = this.queryParams;
      this.$modal.confirm('是否确认导出所有自动任务数据项？').then(() => {
        this.exportLoading = true;
        return exportZDCB(queryParams);
      }).then(response => {
        this.$download.name(response.msg);
        this.exportLoading = false;
      }).catch(() => {});
    }
  }
};
</script>
