<template>
      <div class="Jcommon-layout">
        <div class="Jcommon-layout-center">
            <el-row class="Jcommon-search-box" :gutter="16">
    			<el-form :model="queryParams" ref="queryForm" v-show="showSearch">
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
					      <el-form-item label="电表类型" prop="meterType">
                  <el-input v-model="form.meterType" placeholder="请输入电表类型" />
					      </el-form-item>
				      </el-col>
					<el-col :span="4">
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
				          v-hasPermi="['system:meters:add']"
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
				          v-hasPermi="['system:meters:edit']"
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
				          v-hasPermi="['system:meters:remove']"
				        >删除</el-button>
				      </el-col>

              <el-col :span="1.5">
                <el-button
                  type="info"
                  plain
                  icon="el-icon-edit"
                  size="mini"
                  :disabled="single"
                @click="handleMeterReading()"
                v-hasPermi="['system:meters:read']"
                >抄表</el-button>
              </el-col>


            </el-row>
				     <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
				 </div>

			    <JTable v-loading="loading" :data="metersList" @selection-change="handleSelectionChange">
			      <el-table-column type="selection" width="55" align="center" />
				  <el-table-column label="id" align="center" prop="id" v-if="false" />
  				  <el-table-column label="电表号" align="center" prop="meterNumber" />
  				  <el-table-column label="电表类型" align="center" prop="meterType" />
  				  <el-table-column label="户号" align="center" prop="householdNumber" />
  				  <el-table-column label="当前电量" align="center" prop="totalPowerUsage" />
  				  <el-table-column label="剩余电量" align="center" prop="remainingPower" />
  				  <el-table-column label="充值电量" align="center" prop="rechargePower" />
			      <el-table-column label="最近抄表时间" align="center" prop="lastReadingTime" width="180">
			        <template slot-scope="scope">
			          <span>{{ parseTime(scope.row.lastReadingTime, '{y}-{m}-{d}') }}</span>
			        </template>
			      </el-table-column>
  				  <el-table-column label="状态" align="center" prop="status" />
  				  <el-table-column label="类别" align="center" prop="category" />
  				  <el-table-column label="备注" align="center" prop="notes" />
            <el-table-column label="地址" align="center" prop="address" />
            <el-table-column label="初始值" align="center" prop="initialValue" />
            <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
			        <template slot-scope="scope">
			          <el-button
			            size="mini"
			            type="text"
			            icon="el-icon-edit"
			            @click="handleUpdate(scope.row)"
			            v-hasPermi="['system:meters:edit']"
			          >修改</el-button>
			          <el-button
			            size="mini"
			            type="text"
			            icon="el-icon-delete"
			            @click="handleDelete(scope.row)"
			            v-hasPermi="['system:meters:remove']"
			          >删除</el-button>
                <el-button
                  size="mini"
                  type="text"
                  icon="el-icon-refresh"
                  @click="handleMeterReading(scope.row)"
                  v-hasPermi="['system:meters:read']"
                >抄表</el-button>
                <el-button
                  size="mini"
                  type="text"
                  icon="el-icon-edit"
                  @click="handleWriteMeter(scope.row)"
                  v-hasPermi="['system:meters:write']"
                >写表</el-button>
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

    <!-- 添加或修改电表管理对话框 -->
    <el-dialog :title="title" :visible.sync="open" width="500px" append-to-body :close-on-click-modal="false">
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="电表号" prop="meterNumber">
          <el-input v-model="form.meterNumber" placeholder="请输入电表号" />
        </el-form-item>
        <el-form-item label="电表类型" prop="meterType">
            <el-input v-model="form.meterType" placeholder="请输入电表类型" />
        </el-form-item>
        <el-form-item label="户号" prop="householdNumber">
          <el-input v-model="form.householdNumber" placeholder="请输入户号" />
        </el-form-item>
        <el-form-item label="当前电量" prop="totalPowerUsage">
          <el-input v-model="form.totalPowerUsage" placeholder="请输入当前电量" />
        </el-form-item>
        <el-form-item label="剩余电量" prop="remainingPower">
          <el-input v-model="form.remainingPower" placeholder="请输入剩余电量" />
        </el-form-item>
        <el-form-item label="充值电量" prop="rechargePower">
          <el-input v-model="form.rechargePower" placeholder="请输入充值电量" />
        </el-form-item>
        <el-form-item label="状态">
          <el-input v-model="form.status" placeholder="请输入状态" />
        </el-form-item>
        <el-form-item label="类别" prop="category">
          <el-input v-model="form.category" placeholder="请输入类别" />
        </el-form-item>
        <el-form-item label="备注" prop="notes">
          <el-input v-model="form.notes" type="textarea" placeholder="请输入内容" />
        </el-form-item>
        <el-form-item label="地址" prop="address">
          <el-input v-model="form.address" placeholder="请输入地址" />
        </el-form-item>

        <el-form-item label="初始值" prop="initialValue">
          <el-input v-model="form.initialValue" placeholder="请输入初始值" />
        </el-form-item>

      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="submitForm">确 定</el-button>
        <el-button @click="cancel">取 消</el-button>
      </div>
    </el-dialog>

    <!-- 写表对话框 -->
    <el-dialog title="写剩余电量" :visible.sync="writeDialogVisible" width="400px" append-to-body :close-on-click-modal="false">
      <el-form ref="writeForm" :model="writeForm" label-width="100px">
        <el-form-item label="电表号">
          <el-input v-model="writeForm.meterNumber" disabled />
        </el-form-item>
        <el-form-item label="户号">
          <el-input v-model="writeForm.householdNumber" disabled />
        </el-form-item>
        <el-form-item label="剩余电量" prop="remainingPower">
          <el-input v-model="writeForm.remainingPower" placeholder="请输入剩余电量" />
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="submitWriteForm">确 定</el-button>
        <el-button @click="cancelWriteDialog">取 消</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { listMeters, getMeters, delMeters, addMeters, updateMeters, exportMeters, readMeter, writeMeter } from "@/api/system/meters";

export default {
  name: "Meters",
  data() {
    return {
      selectedMeterNumber: null,  // 保存选中的电表号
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
      // 电表管理表格数据
      metersList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        currentPage: 1,
        pageSize: 10,
        address: null,        // 新增查询字段
        initialValue: null,  // 新增查询字段
        meterNumber: null,
        meterType: null,
        householdNumber: null,
        totalPowerUsage: null,
        remainingPower: null,
        rechargePower: null,
        lastReadingTime: null,
        status: null,
        category: null,
        notes: null
      },
      // 表单参数
      form: {
        id: null,
        meterNumber: null,
        meterType: null,
        householdNumber: null,
        totalPowerUsage: null,
        remainingPower: null,
        rechargePower: null,
        lastReadingTime: null,
        status: "0",
        category: null,
        notes: null,
        address: null,        // 新增表单字段
        initialValue: null    // 新增表单字段
      },
      // 表单校验
      rules: {
      },
      writeDialogVisible: false,
      writeForm: {
        meterNumber: null,
        householdNumber: null,
        remainingPower: null
      }
    };
  },
  created() {
    this.getList();
  },
  methods: {
    /** 处理抄表按钮的点击 */
    handleMeterReading(row) {
      let meterNumber;
      let householdNumber;

      // 如果传入了行数据，直接使用行的电表号和户号
      if (row && row.meterNumber) {
        meterNumber = row.meterNumber;
        householdNumber = row.householdNumber;
      } else {
        // 否则使用选中的电表号（用于顶部按钮）
        if (!this.selectedMeterNumber) {
          this.$modal.msgError('请先选择电表');
          return;
        }

        // 查找选中行的完整数据
        const selectedRow = this.metersList.find(item => item.meterNumber === this.selectedMeterNumber);
        if (selectedRow) {
          meterNumber = selectedRow.meterNumber;
          householdNumber = selectedRow.householdNumber;
        } else {
          meterNumber = this.selectedMeterNumber;
        }
      }

      this.$modal.confirm('确定执行抄表操作吗？').then(() => {
        console.log("传递的电表号: ", meterNumber, "户号: ", householdNumber);  // 打印电表号和户号

        // 显示加载中提示
        const loadingInstance = this.$loading({
          lock: true,
          text: '抄表中，请稍候...',
          spinner: 'el-icon-loading',
          background: 'rgba(0, 0, 0, 0.7)'
        });

        // 调用后端接口发起抄表请求
        readMeter(meterNumber, householdNumber).then(response => {
          loadingInstance.close();
          // 输出完整响应以便调试
          console.log("抄表响应:", response);

          // 处理各种可能的错误情况
          if (response === "抄表成功" || (response.data && response.data === "抄表成功")) {
            this.$modal.msgSuccess('抄表成功');
            this.getList();  // 刷新列表，后端会自动更新剩余电量
          } else {
            // 尝试多种可能的响应格式获取错误信息
            let errorMsg = response;
            if (typeof response === 'object') {
              errorMsg = response.data || response.msg || response.message || JSON.stringify(response);
            }
            this.$modal.msgError(errorMsg);
          }
        }).catch((error) => {
          loadingInstance.close();
          console.error('抄表请求失败:', error);
          this.$modal.msgError(error.message || '抄表请求失败，请检查网络连接');
        });
      }).catch(() => {
        // 用户取消操作，不做任何处理
      });
    },
    /** 查询电表管理列表 */
    getList() {
      this.loading = true;
      listMeters(this.queryParams).then(response => {
        this.metersList = response.data.list;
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
        meterNumber: null,
        meterType: null,
        householdNumber: null,
        totalPowerUsage: null,
        remainingPower: null,
        rechargePower: null,
        lastReadingTime: null,
        status: "0",
        category: null,
        notes: null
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
    // 在handleSelectionChange方法中保存选中的电表号
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.id);
      this.single = selection.length !== 1;
      this.multiple = !selection.length;

      // 确保选择了电表后，获取并保存电表号
      if (selection.length > 0) {
        const selectedMeter = selection[0]; // 只选择单个电表
        this.selectedMeterNumber = selectedMeter.meterNumber;  // 保存电表号
        console.log("选中的电表号: ", this.selectedMeterNumber);  // 打印选择的电表号
      }
    },
    /** 新增按钮操作 */
    handleAdd() {
      this.reset();
      this.open = true;
      this.title = "添加电表管理";
    },
    /** 修改按钮操作 */
    handleUpdate(row) {
      this.reset();
      const id = row.id || this.ids
      getMeters(id).then(response => {
        this.form = response.data;
        this.open = true;
        this.title = "修改电表管理";
      });
    },
    /** 提交按钮 */
    submitForm() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          if (this.form.id != null) {
            updateMeters(this.form).then(response => {
              this.$modal.msgSuccess("修改成功");
              this.open = false;
              this.getList();
            });
          } else {
            addMeters(this.form).then(response => {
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
      this.$modal.confirm('是否确认删除电表管理编号为"' + ids + '"的数据项？').then(function() {
        return delMeters(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("删除成功");
      }).catch(() => {});
    },
    handleWriteMeter(row) {
      this.writeForm.meterNumber = row.meterNumber;
      this.writeForm.householdNumber = row.householdNumber;
      this.writeForm.remainingPower = row.remainingPower; // Set current value as default
      this.writeDialogVisible = true;
    },
    submitWriteForm() {
      // 1. 必填校验
      if (!this.writeForm.remainingPower) {
        this.$modal.msgError('请输入剩余电量');
        return;
      }
      // // 2. 必须是四位数字的校验（例如 0123, 1234）  可以不用了
      // if (!/^\d{4}$/.test(this.writeForm.remainingPower)) {
      //   this.$modal.msgError('剩余电量必须是4位数字（如 0123、1234）');
      //   return;
      // }

      // 显示加载中提示
      const loadingInstance = this.$loading({
        lock: true,
        text: '写表中，请稍候...',
        spinner: 'el-icon-loading',
        background: 'rgba(0, 0, 0, 0.7)'
      });

      const { meterNumber, householdNumber, remainingPower } = this.writeForm;
      writeMeter(meterNumber, householdNumber, remainingPower).then(response => {
        loadingInstance.close();
        // 输出完整响应以便调试
        console.log("写表响应:", response);

        // 处理各种可能的错误情况
        if (response === "写表成功" || (response.data && response.data === "写表成功")) {
          this.$modal.msgSuccess("写表成功");
          this.writeDialogVisible = false;
          this.getList();
        } else {
          // 尝试多种可能的响应格式获取错误信息
          let errorMsg = response;
          if (typeof response === 'object') {
            errorMsg = response.data || response.msg || response.message || JSON.stringify(response);
          }
          this.$modal.msgError(errorMsg);
          // 错误时不关闭对话框，让用户可以修改后重试
        }
      }).catch((error) => {
        loadingInstance.close();
        console.error('写表请求失败:', error);
        this.$modal.msgError(error.message || '写表请求失败，请检查网络连接');
      });
    },
    cancelWriteDialog() {
      this.writeDialogVisible = false;
      this.resetWriteForm();
    },
    resetWriteForm() {
      this.writeForm = {
        meterNumber: null,
        householdNumber: null,
        remainingPower: null
      };
      this.resetForm("writeForm");
    }
  }
};
</script>
