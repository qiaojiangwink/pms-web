<template>
      <div class="Jcommon-layout">
        <div class="Jcommon-layout-center">
            <el-row class="Jcommon-search-box" :gutter="16">
    			<el-form :model="queryParams" ref="queryForm" v-show="showSearch">
					<el-col :span="6">
				      <el-form-item label="收发器号" prop="sfqid">
				        <el-input
				          v-model="queryParams.sfqid"
				          placeholder="请输入收发器号"
				          clearable
				          size="small"
				          @keyup.enter.native="handleQuery"
				        />
				      </el-form-item>
				     </el-col>
<!--					<el-col :span="6">-->
<!--				      <el-form-item label="通讯方式" prop="txfs">-->
<!--				        <el-input-->
<!--				          v-model="queryParams.txfs"-->
<!--				          placeholder="请输入通讯方式"-->
<!--				          clearable-->
<!--				          size="small"-->
<!--				          @keyup.enter.native="handleQuery"-->
<!--				        />-->
<!--				      </el-form-item>-->
<!--				     </el-col>-->
<!--					<el-col :span="6">-->
<!--				      <el-form-item label="抄表号" prop="cbh">-->
<!--				        <el-input-->
<!--				          v-model="queryParams.cbh"-->
<!--				          placeholder="请输入抄表号"-->
<!--				          clearable-->
<!--				          size="small"-->
<!--				          @keyup.enter.native="handleQuery"-->
<!--				        />-->
<!--				      </el-form-item>-->
<!--				     </el-col>-->
					<el-col :span="6">
				      <el-form-item label="com号" prop="com">
				        <el-input
				          v-model="queryParams.com"
				          placeholder="请输入com号"
				          clearable
				          size="small"
				          @keyup.enter.native="handleQuery"
				        />
				      </el-form-item>
				     </el-col>
<!--					<el-col :span="6">-->
<!--				      <el-form-item label="ip" prop="ipaddr">-->
<!--				        <el-input-->
<!--				          v-model="queryParams.ipaddr"-->
<!--				          placeholder="请输入ip"-->
<!--				          clearable-->
<!--				          size="small"-->
<!--				          @keyup.enter.native="handleQuery"-->
<!--				        />-->
<!--				      </el-form-item>-->
<!--				     </el-col>-->
<!--					<el-col :span="6">-->
<!--				      <el-form-item label="端口" prop="port">-->
<!--				        <el-input-->
<!--				          v-model="queryParams.port"-->
<!--				          placeholder="请输入端口"-->
<!--				          clearable-->
<!--				          size="small"-->
<!--				          @keyup.enter.native="handleQuery"-->
<!--				        />-->
<!--				      </el-form-item>-->
<!--				     </el-col>-->
					<el-col :span="6">
				      <el-form-item label="netid" prop="netid">
				        <el-input
				          v-model="queryParams.netid"
				          placeholder="请输入过滤"
				          clearable
				          size="small"
				          @keyup.enter.native="handleQuery"
				        />
				      </el-form-item>
				     </el-col>
<!--					<el-col :span="6">-->
<!--				      <el-form-item label="状态" prop="status">-->
<!--				        <el-input-->
<!--				          v-model="queryParams.status"-->
<!--				          placeholder="请输入状态"-->
<!--				          clearable-->
<!--				          size="small"-->
<!--				          @keyup.enter.native="handleQuery"-->
<!--				        />-->
<!--				      </el-form-item>-->
<!--				     </el-col>-->
<!--					<el-col :span="6">-->
<!--				      <el-form-item label="备注" prop="wirelessId">-->
<!--				        <el-input-->
<!--				          v-model="queryParams.wirelessId"-->
<!--				          placeholder="请输入备注"-->
<!--				          clearable-->
<!--				          size="small"-->
<!--				          @keyup.enter.native="handleQuery"-->
<!--				        />-->
<!--				      </el-form-item>-->
<!--				     </el-col>-->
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
				          v-hasPermi="['system:sfqinfo:add']"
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
				          v-hasPermi="['system:sfqinfo:edit']"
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
				          v-hasPermi="['system:sfqinfo:remove']"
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
				          v-hasPermi="['system:sfqinfo:export']"
				        >导出</el-button>
				      </el-col>

				    </el-row>
				     <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
				 </div>

			    <JTable v-loading="loading" :data="sfqinfoList" @selection-change="handleSelectionChange">
			      <el-table-column type="selection" width="55" align="center" />
				  <el-table-column label="编号" align="center" prop="bh" />
  				  <el-table-column label="收发器号" align="center" prop="sfqid" />
  				  <el-table-column label="通讯方式" align="center" prop="txfs" />
  				  <el-table-column label="抄表号" align="center" prop="cbh" />
  				  <el-table-column label="com号" align="center" prop="com" />
  				  <el-table-column label="ip" align="center" prop="ipaddr" />
  				  <el-table-column label="端口" align="center" prop="port" />
  				  <el-table-column label="netid" align="center" prop="netid" />
  				  <el-table-column label="状态" align="center" prop="status" />
  				  <el-table-column label="备注" align="center" prop="wirelessId" />
			      <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
			        <template slot-scope="scope">
			          <el-button
			            size="mini"
			            type="text"
			            icon="el-icon-edit"
			            @click="handleUpdate(scope.row)"
			            v-hasPermi="['system:sfqinfo:edit']"
			          >修改</el-button>
			          <el-button
			            size="mini"
			            type="text"
			            icon="el-icon-delete"
			            @click="handleDelete(scope.row)"
			            v-hasPermi="['system:sfqinfo:remove']"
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

    <!-- 添加或修改收发器管理对话框 -->
    <el-dialog :title="title" :visible.sync="open" width="500px" append-to-body :close-on-click-modal="false">
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="收发器号" prop="sfqid">
          <el-input v-model="form.sfqid" placeholder="请输入收发器号" />
        </el-form-item>
        <el-form-item label="通讯方式" prop="txfs">
          <el-input v-model="form.txfs" placeholder="请输入通讯方式" />
        </el-form-item>
        <el-form-item label="抄表号" prop="cbh">
          <el-input v-model="form.cbh" placeholder="请输入抄表号" />
        </el-form-item>
        <el-form-item label="com号" prop="com">
          <el-input v-model="form.com" placeholder="请输入com号" />
        </el-form-item>
        <el-form-item label="ip" prop="ipaddr">
          <el-input v-model="form.ipaddr" placeholder="请输入ip" />
        </el-form-item>
        <el-form-item label="端口" prop="port">
          <el-input v-model="form.port" placeholder="请输入端口" />
        </el-form-item>
        <el-form-item label="netid" prop="netid">
          <el-input v-model="form.netid" placeholder="请输入过滤" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-input v-model="form.status" placeholder="请输入状态" />
        </el-form-item>
        <el-form-item label="备注" prop="wirelessId">
          <el-input v-model="form.wirelessId" placeholder="请输入备注" />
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
import { listSfqinfo, getSfqinfo, delSfqinfo, addSfqinfo, updateSfqinfo, exportSfqinfo } from "@/api/system/sfqinfo";

export default {
  name: "Sfqinfo",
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
      // 收发器管理表格数据
      sfqinfoList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        currentPage: 1,
        pageSize: 50,
        sfqid: null,
        txfs: null,
        cbh: null,
        com: null,
        ipaddr: null,
        port: null,
        netid: null,
        status: null,
        wirelessId: null
      },
      // 表单参数
      form: {},
      // 表单校验
      rules: {
        sfqid: [
          { required: true, message: "收发器号不能为空", trigger: "blur" }
        ],
      }
    };
  },
  created() {
    this.getList();
  },
  methods: {
    /** 查询收发器管理列表 */
    getList() {
      this.loading = true;
      listSfqinfo(this.queryParams).then(response => {
        this.sfqinfoList = response.data.list;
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
        bh: null,
        sfqid: null,
        txfs: null,
        cbh: null,
        com: null,
        ipaddr: null,
        port: null,
        netid: null,
        status: null,
        wirelessId: null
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
      this.ids = selection.map(item => item.bh)
      this.single = selection.length!==1
      this.multiple = !selection.length
    },
    /** 新增按钮操作 */
    handleAdd() {
      this.reset();
      this.open = true;
      this.title = "添加收发器管理";
    },
    /** 修改按钮操作 */
    handleUpdate(row) {
      this.reset();
      const bh = row.bh || this.ids
      getSfqinfo(bh).then(response => {
        this.form = response.data;
        this.open = true;
        this.title = "修改收发器管理";
      });
    },
    /** 提交按钮 */
    submitForm() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          if (this.form.bh != null) {
            updateSfqinfo(this.form).then(response => {
              this.$modal.msgSuccess("修改成功");
              this.open = false;
              this.getList();
            });
          } else {
            addSfqinfo(this.form).then(response => {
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
      const bhs = row.bh || this.ids;
      this.$modal.confirm('是否确认删除收发器管理编号为"' + bhs + '"的数据项？').then(function() {
        return delSfqinfo(bhs);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("删除成功");
      }).catch(() => {});
    },
    /** 导出按钮操作 */
    handleExport() {
      const queryParams = this.queryParams;
      this.$modal.confirm('是否确认导出所有收发器管理数据项？').then(() => {
        this.exportLoading = true;
        return exportSfqinfo(queryParams);
      }).then(response => {
        this.$download.name(response.msg);
        this.exportLoading = false;
      }).catch(() => {});
    }
  }
};
</script>
