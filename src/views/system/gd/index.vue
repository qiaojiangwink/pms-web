<template>
  <div class="Jcommon-layout">
    <div class="Jcommon-layout-center">
      <el-row class="Jcommon-search-box" :gutter="16">
        <el-form :model="queryParams" ref="queryForm" v-show="showSearch">
          <el-row :gutter="16">
            <el-col :span="4">
              <el-form-item label="门牌号" prop="mph">
                <el-input v-model="queryParams.mph" placeholder="请输入门牌号" clearable size="small" @keyup.enter.native="handleQuery"/>
              </el-form-item>
            </el-col>
            <el-col :span="4">
              <el-form-item label="收发器号" prop="sfqid">
                <MeterTypeSelector
                  v-model="queryParams.sfqid"
                  placeholder="请选择收发器号"
                  size="small"
                  @change="handleMeterTypeChange"
                />
              </el-form-item>
            </el-col>
            <el-col :span="4">
              <el-form-item label="写电状态" prop="xfStatus">
                <el-select
                  v-model="queryParams.xfStatus"
                  placeholder="请选择写电状态"
                  clearable
                  size="small"
                  @change="handleQuery"
                >
                  <el-option label="成功" value="成功" />
                  <el-option label="失败" value="失败" />
                  <el-option label="未写电" value="未写电" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="4">
              <el-form-item label="购电时间" prop="gdsj">
                <el-date-picker
                  clearable
                  size="small"
                  v-model="queryParams.gdsj"
                  type="date"
                  value-format="yyyy-MM-dd"
                  placeholder="选择购电日期"
                />
              </el-form-item>
            </el-col>
            <el-col :span="4">
              <el-form-item label="网络ID" prop="netid">
                <el-input v-model="queryParams.netid" placeholder="请输入网络ID" clearable size="small" @keyup.enter.native="handleQuery"/>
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
                v-hasPermi="['system:gd:add']"
                >新增</el-button
              >
            </el-col>
            <el-col :span="1.5">
              <el-button
                type="success"
                plain
                icon="el-icon-edit"
                size="mini"
                :disabled="single"
                @click="handleUpdate"
                v-hasPermi="['system:gd:edit']"
                >修改</el-button
              >
            </el-col>
            <el-col :span="1.5">
              <el-button
                type="danger"
                plain
                icon="el-icon-delete"
                size="mini"
                :disabled="multiple"
                @click="handleDelete"
                v-hasPermi="['system:gd:remove']"
                >删除</el-button
              >
            </el-col>
            <el-col :span="1.5">
              <el-button
                type="warning"
                plain
                icon="el-icon-download"
                size="mini"
                :loading="exportLoading"
                @click="handleExport"
                v-hasPermi="['system:gd:export']"
                >导出</el-button
              >
            </el-col>
            <el-col :span="1.5">
              <el-button
                type="info"
                plain
                icon="el-icon-refresh-right"
                size="mini"
                :loading="retryLoading"
                @click="handleRetryFailedWrites"
                v-hasPermi="['system:meters:retry']"
                >插队重写</el-button
              >
            </el-col>

          </el-row>
          <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
        </div>

        <JTable v-loading="loading" :data="gdList" @selection-change="handleSelectionChange">
          <el-table-column type="selection" width="55" align="center" />
          <el-table-column label="门牌号" align="center" prop="mph" width="150px" />
<!--          <el-table-column label="收发器号" align="center" prop="sfqid" width="120px"/>-->
          <el-table-column label="电表号" align="center" prop="dbh" />
          <el-table-column label="户号" align="center" prop="hh" />
          <el-table-column label="购电时间" align="center" prop="gdsj" width="180">
            <template slot-scope="scope">
              <span>{{ parseTime(scope.row.gdsj, '{y}-{m}-{d} {h}:{i}:{s}') }}</span>
            </template>
          </el-table-column>
<!--          <el-table-column label="剩余电量" align="center" prop="sydl" />-->
          <el-table-column label="购电量" align="center" prop="gdl" />
          <el-table-column label="写前电量" align="center" prop="beforePower" />
          <el-table-column label="写后电量" align="center" prop="afterPower" />
          <el-table-column label="最后写电时间" align="center" prop="lastWriteTime" width="180">
            <template slot-scope="scope">
              <span>{{ parseTime(scope.row.lastWriteTime, '{y}-{m}-{d} {h}:{i}:{s}') }}</span>
            </template>
          </el-table-column>
<!--          <el-table-column label="总供电量" align="center" prop="zgdl" />-->
<!--          <el-table-column label="余电总量" align="center" prop="ydzl" />-->
<!--          <el-table-column label="状态" align="center" prop="status" />-->
<!--          <el-table-column label="前购电时间" align="center" prop="qgdl" width="180">-->
<!--            <template slot-scope="scope">-->
<!--              <span>{{ parseTime(scope.row.qgdl, '{y}-{m}-{d} {h}:{i}:{s}') }}</span>-->
<!--            </template>-->
<!--          </el-table-column>-->
<!--          <el-table-column label="电价" align="center" prop="dj" />-->
<!--          <el-table-column label="ske" align="center" prop="ske" />-->
<!--          <el-table-column label="ssk" align="center" prop="ssk" />-->
<!--          <el-table-column label="change1" align="center" prop="change1" />-->
<!--          <el-table-column label="joueno" align="center" prop="joueno" width="180px" />-->
<!--          <el-table-column label="idserial" align="center" prop="idserial"  width="120px" />-->
          <el-table-column label="支付方式" align="center" prop="paytype" />
<!--          <el-table-column label="recno" align="center" prop="recNo" />-->
          <el-table-column label="网络ID" align="center" prop="netid" width="80px" />
          <el-table-column label="写电状态" align="center" prop="xfStatus" width="100px">
            <template slot-scope="scope">
              <el-tag v-if="scope.row.xfStatus === '成功'" type="success">成功</el-tag>
              <el-tag v-else-if="scope.row.xfStatus === '失败'" type="danger">失败</el-tag>
              <el-tag v-else-if="scope.row.xfStatus === '未写电'" type="info">未写电</el-tag>
              <span v-else>{{ scope.row.xfStatus }}</span>
            </template>
          </el-table-column>
          <el-table-column label="操作" align="center" class-name="small-padding fixed-width" fixed="right">
            <template slot-scope="scope">
              <el-button
                size="mini"
                type="text"
                icon="el-icon-edit"
                @click="handleUpdate(scope.row)"
                v-hasPermi="['system:gd:edit']"
                >修改</el-button
              >
              <el-button
                size="mini"
                type="text"
                icon="el-icon-delete"
                @click="handleDelete(scope.row)"
                v-hasPermi="['system:gd:remove']"
                >删除</el-button
              >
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

    <!-- 添加或修改购电日志对话框 -->
    <el-dialog :title="title" :visible.sync="open" width="1000px" :close-on-click-modal="false">
      <el-form ref="form" :model="form" :rules="rules" label-width="100px">
        <el-row :gutter="10">
          <el-col :span="8">
            <el-form-item label="门牌号" prop="mph">
              <el-input v-model="form.mph" placeholder="请输入门牌号" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="收发器号" prop="sfqid">
              <el-input v-model="form.sfqid" placeholder="请输入收发器号" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="电表号" prop="dbh">
              <el-input v-model="form.dbh" placeholder="请输入电表号" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="户号" prop="hh">
              <el-input v-model="form.hh" placeholder="请输入户号" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="购电时间" prop="gdsj">
              <el-date-picker
                v-model="form.gdsj"
                type="date"
                value-format="yyyy-MM-dd"
                placeholder="选择购电日期"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="剩余电量" prop="sydl">
              <el-input v-model="form.sydl" placeholder="请输入剩余电量" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="购电量" prop="gdl">
              <el-input v-model="form.gdl" placeholder="请输入购电量" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="总供电量" prop="zgdl">
              <el-input v-model="form.zgdl" placeholder="请输入总供电量" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="余电总量" prop="ydzl">
              <el-input v-model="form.ydzl" placeholder="请输入余电总量" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="状态" prop="status">
              <el-input v-model="form.status" placeholder="请输入状态" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="前购电时间" prop="qgdl">
              <el-date-picker
                v-model="form.qgdl"
                type="date"
                value-format="yyyy-MM-dd"
                placeholder="选择前购电日期"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="电价" prop="dj">
              <el-input v-model="form.dj" placeholder="请输入电价" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="ske" prop="ske">
              <el-input v-model="form.ske" placeholder="请输入ske" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="ssk" prop="ssk">
              <el-input v-model="form.ssk" placeholder="请输入ssk" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="change1" prop="change1">
              <el-input v-model="form.change1" placeholder="请输入change1" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="joueno" prop="joueno">
              <el-input v-model="form.joueno" placeholder="请输入joueno" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="idserial" prop="idserial">
              <el-input v-model="form.idserial" placeholder="请输入idserial" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="支付方式" prop="paytype">
              <el-input v-model="form.paytype" placeholder="请输入支付方式" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="recno" prop="recNo">
              <el-input v-model="form.recNo" placeholder="请输入recno" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="写电状态" prop="xfStatus">
              <el-select v-model="form.xfStatus" placeholder="请选择写电状态">
                <el-option label="成功" value="成功" />
                <el-option label="失败" value="失败" />
                <el-option label="未写电" value="未写电" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="网络ID" prop="netid">
              <el-input v-model="form.netid" placeholder="请输入网络ID" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="submitForm">确 定</el-button>
        <el-button @click="cancel">取 消</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { listGd, getGd, delGd, addGd, updateGd, exportGd } from "@/api/system/gd";
import { retryFailedWrites } from "@/api/system/meters";
import MeterTypeSelector from '@/components/MeterTypeSelector';

export default {
  name: "Gd",
  components: {
    MeterTypeSelector
  },
  data() {
    return {
      // 遮罩层
      loading: true,
      // 导出遮罩层
      exportLoading: false,
      // 重试遮罩层
      retryLoading: false,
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
      // 购电日志表格数据
      gdList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        currentPage: 1,
        pageSize: 100,
        mph: null,
        sfqid: null,
        gdsj: null,
        sydl: null,
        gdl: null,
        zgdl: null,
        ydzl: null,
        status: null,
        qgdl: null,
        dj: null,
        ske: null,
        ssk: null,
        change1: null,
        joueno: null,
        idserial: null,
        paytype: null,
        recNo: null,
        xfStatus: null,
        beforePower: null,
        afterPower: null,
        netid: null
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
    /** 查询购电日志列表 */
    getList() {
      this.loading = true;
      // 直接传 this.queryParams，不要手动加 %
      listGd(this.queryParams).then(response => {
        this.gdList = response.data.list;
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
        mph: null,
        sfqid: null,
        gdsj: null,
        sydl: null,
        gdl: null,
        zgdl: null,
        ydzl: null,
        status: null,
        qgdl: null,
        dj: null,
        ske: null,
        ssk: null,
        change1: null,
        joueno: null,
        idserial: null,
        paytype: null,
        recNo: null,
        xfStatus: null,
        beforePower: null,
        afterPower: null,
        netid: null
      };
      this.resetForm('form');
    },
    /** 电表类型变化处理 */
    handleMeterTypeChange(value, queryType) {
      this.queryParams.sfqid = value;
      this.queryParams.queryType = queryType || 'exact';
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
      this.handleQuery();
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.id);
      this.single = selection.length!==1;
      this.multiple = !selection.length;
    },
    /** 新增按钮操作 */
    handleAdd() {
      this.reset();
      this.open = true;
      this.title = '添加购电日志';
    },
    /** 修改按钮操作 */
    handleUpdate(row) {
      this.reset();
      const id = row.id || this.ids;
      getGd(id).then(response => {
        this.form = response.data;
        this.open = true;
        this.title = '修改购电日志';
      });
    },
    /** 提交按钮 */
    submitForm() {
      this.$refs['form'].validate(valid => {
        if (valid) {
          if (this.form.id != null) {
            updateGd(this.form).then(() => {
              this.$modal.msgSuccess('修改成功');
              this.open = false;
              this.getList();
            });
          } else {
            addGd(this.form).then(() => {
              this.$modal.msgSuccess('新增成功');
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
      this.$modal.confirm('是否确认删除购电日志编号为"' + ids + '"的数据项？').then(function() {
        return delGd(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess('删除成功');
      }).catch(() => {});
    },
    /** 导出按钮操作 */
    handleExport() {
      const queryParams = this.queryParams;
      this.$modal.confirm('是否确认导出所有购电日志数据项？').then(() => {
        this.exportLoading = true;
        return exportGd(queryParams);
      }).then(response => {
        this.$download.name(response.msg);
        this.exportLoading = false;
      }).catch(() => {});
    },
    /** 插队重写按钮操作 */
    handleRetryFailedWrites() {
      this.$modal.confirm('是否确认手动触发重试写表失败的记录？此操作将立即执行重试任务。').then(() => {
        this.retryLoading = true;
        return retryFailedWrites();
      }).then(response => {
        this.$modal.msgSuccess(response.msg || '插队重写指令已发送，系统正在后台处理');
        this.retryLoading = false;
      }).catch((error) => {
        this.retryLoading = false;
        // 只在网络错误等明显问题时显示错误信息
        if (error && error.message) {
          this.$modal.msgError('插队重写请求失败: ' + error.message);
        }
      });
    }
  }
};
</script>
