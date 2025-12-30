<template>
  <div class="meter-container">
    <!-- 左侧收发器树形结构 -->
    <div class="left-tree-panel">
      <div class="tree-header">
        <span class="tree-title">收发器类型</span>
        <el-button
          type="text"
          size="mini"
          icon="el-icon-refresh"
          @click="refreshMeterTypeTree"
          title="刷新"
        />
      </div>
      <div class="tree-content">
        <el-tree
          ref="meterTypeTree"
          :data="meterTypeTree"
          :props="treeProps"
          node-key="id"
          :expand-on-click-node="false"
          :highlight-current="true"
          :default-expand-all="false"
          @node-click="handleTreeNodeClick"
        >
          <span class="custom-tree-node" slot-scope="{ node, data }">
            <span class="tree-node-label" :title="node.label">
              <i :class="data.children && data.children.length > 0 ? 'el-icon-office-building' : 'el-icon-s-home'"></i>
              {{ node.label }}
            </span>
          </span>
        </el-tree>
      </div>
    </div>

    <!-- 右侧内容区域 -->
    <div class="right-content-panel">
      <div class="Jcommon-layout">
        <div class="Jcommon-layout-center">
          <el-row class="Jcommon-search-box" :gutter="16">
            <el-form :model="queryParams" ref="queryForm" v-show="showSearch">
              <!-- 查询条件 -->
              <el-row :gutter="16">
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
                  <el-form-item label="门牌号" prop="address">
                    <el-input
                      v-model="queryParams.address"
                      placeholder="请输入门牌号"
                      clearable
                      size="small"
                      @keyup.enter.native="handleQuery"
                    />
                  </el-form-item>
                </el-col>
                <el-col :span="4">
                  <el-form-item label="通断状态" prop="switchStatus">
                    <el-select
                      v-model="queryParams.switchStatus"
                      placeholder="请选择通断状态"
                      clearable
                      size="small"
                      @change="handleQuery"
                    >
                      <el-option label="通" value="on" />
                      <el-option label="断" value="off" />
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="4">
                  <el-form-item label="电表类型" prop="meterCategory">
                    <el-select
                      v-model="queryParams.meterCategory"
                      placeholder="请选择电表类型"
                      clearable
                      size="small"
                      @change="handleQuery"
                      :loading="dictLoading"
                    >
                      <el-option
                        v-for="dict in electricTypeOptions"
                        :key="dict.dictValue"
                        :label="dict.dictLabel"
                        :value="dict.dictValue"
                      ></el-option>
                    </el-select>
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
      <div class="Jcommon-layout-main Jflex-main" style="margin-top: 0;">
        <div class="Jcommon-head" style="padding-bottom: 4px;">
          <el-row :gutter="8" style="margin-bottom: 4px;">
            <el-col :span="1.5">
              <el-button
                type="primary"
                plain
                icon="el-icon-plus"
                size="mini"
                @click="handleAdd"
                v-hasPermi="['system:meters:add']"
              >新增
              </el-button>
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
              >修改
              </el-button>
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
              >删除
              </el-button>
            </el-col>
            <el-col :span="1.5">
              <el-button
                type="primary"
                plain
                icon="el-icon-data-line"
                size="mini"
                @click="handleElectricUsage"
              >用电记录查询
              </el-button>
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
              >抄表
              </el-button>
            </el-col>
            <el-col :span="1.5">
              <el-button
                type="success"
                plain
                icon="el-icon-reading"
                size="mini"
                :disabled="single"
                @click="handleTransceiverReading"
                v-hasPermi="['system:meters:read']"
              >收发器抄表
              </el-button>
            </el-col>
            <el-col :span="1.5">
              <el-button
                type="success"
                plain
                icon="el-icon-edit"
                size="mini"
                :disabled="single"
                @click="handleWriteMeter"
                v-hasPermi="['system:meters:write']"
              >写表
              </el-button>
            </el-col>
            <el-col :span="1.5">
              <el-button
                type="danger"
                plain
                icon="el-icon-switch-button"
                size="mini"
                :disabled="single"
                @click="handleSwitchControl"
                v-hasPermi="['system:meters:switch']"
              >分合闸
              </el-button>
            </el-col>
            <el-col :span="1.5">
              <el-button
                type="warning"
                plain
                icon="el-icon-setting"
                size="mini"
                :disabled="single"
                @click="handlePowerSetting"
                v-hasPermi="['system:meters:power']"
              >功率设置
              </el-button>
            </el-col>
            <el-col :span="1.5">
              <el-button
                type="warning"
                plain
                icon="el-icon-refresh"
                size="mini"
                @click="handleManualSync"
              >手动同步
              </el-button>
            </el-col>
            <el-col :span="1.5">
              <el-button
                type="success"
                plain
                icon="el-icon-download"
                size="mini"
                @click="handleSyncSbinfo"
                v-hasPermi="['system:meters:sync']"
              >同步sbinfo(252)
              </el-button>
            </el-col>
            <el-col :span="1.5">
              <el-button
                type="primary"
                plain
                icon="el-icon-download"
                size="mini"
                @click="handleSyncSbinfo250"
                v-hasPermi="['system:meters:sync']"
              >同步sbinfo(250)
              </el-button>
            </el-col>
            <el-col :span="1.5">
              <el-button
                type="info"
                plain
                icon="el-icon-refresh"
                size="mini"
                @click="handleSyncMeterCategory"
                v-hasPermi="['system:meters:sync']"
              >类型同步
              </el-button>
            </el-col>
            <el-col :span="1.5">
              <el-button
                type="primary"
                plain
                icon="el-icon-edit"
                size="mini"
                :disabled="ids.length === 0"
                @click="handleBatchWriteMeter"
                v-hasPermi="['system:meters:write']"
              >批量写表(清零)
              </el-button>
            </el-col>
            <el-col :span="1.5">
              <el-button
                type="warning"
                plain
                icon="el-icon-refresh"
                size="mini"
                :disabled="single"
                @click="handleErrorReset"
                v-hasPermi="['system:meters:write']"
              >乱码清零
              </el-button>
            </el-col>
            <el-col :span="1.5">
              <el-button
                type="danger"
                plain
                icon="el-icon-switch-button"
                size="mini"
                :disabled="ids.length === 0"
                @click="handleBatchSwitchControl"
                v-hasPermi="['system:meters:switch']"
              >批量分合闸
              </el-button>
            </el-col>
            <el-col :span="1.5">
              <el-button
                type="primary"
                plain
                icon="el-icon-upload2"
                size="mini"
                @click="openImportDialog"
                v-hasPermi="['system:meters:import']"
              >导入表格
              </el-button>
            </el-col>
            <el-col :span="1.5">
              <el-button
                type="primary"
                plain
                icon="el-icon-upload"
                size="mini"
                @click="openBatchWriteImportDialog"
                v-hasPermi="['system:meters:write']"
              >补助电（导入Excel）
              </el-button>
            </el-col>
            <el-col :span="1.5">
              <el-button
                type="warning"
                plain
                icon="el-icon-download"
                size="mini"
                @click="openDeductDialog"
                v-hasPermi="['system:meters:write']"
              >批量扣电（导入Excel）
              </el-button>
            </el-col>
            <el-col :span="1.5">
              <el-button
                type="success"
                plain
                icon="el-icon-upload2"
                size="mini"
                @click="openSubsidyDialog"
                v-hasPermi="['system:meters:write']"
              >批量补助电（导入Excel）
              </el-button>
            </el-col>
          </el-row>
          <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
        </div>

        <JTable v-loading="loading" :data="metersList" @selection-change="handleSelectionChange" style="margin-top: 4px;">
          <el-table-column type="selection" width="55" align="center" />
          <el-table-column label="id" align="center" prop="id" v-if="false" />
          <el-table-column label="收发器id" align="center" prop="meterType" width="160px" />
          <el-table-column label="电表号" align="center" prop="meterNumber" width="100px" />
          <el-table-column label="门牌号" align="center" prop="address" />
          <el-table-column label="户号" align="center" prop="householdNumber" width="80px" />
          <!--          <el-table-column label="购电量" align="center" prop="totalPowerUsage" width="80px" />-->
          <el-table-column label="剩余电量" align="center" prop="remainingPower" width="80px" />
          <!--          <el-table-column label="总购电量" align="center" prop="rechargePower" width="80px" />-->
          <!--          <el-table-column label="余电总量" align="center" prop="initialValue" width="80px" />-->
          <el-table-column label="最近通讯时间" align="center" prop="lastReadingTime" width="150">
            <template slot="header">
              <span>最近通讯时间</span>
              <el-button
                type="text"
                size="mini"
                @click="toggleSort"
                :icon="getSortIcon()"
                style="margin-left: 5px; padding: 0; color: #409EFF;"
                :title="getSortTitle()"
              ></el-button>
            </template>
            <template slot-scope="scope">
              <span>{{ new Date(scope.row.lastReadingTime).toLocaleString() }}</span>
            </template>
          </el-table-column>
                    <el-table-column v-if="$store.getters.roles && $store.getters.roles.includes('admin')" label="通讯类型" align="center" prop="status" width="120px" />
          <!--          <el-table-column label="最近自动抄表时间" align="center" prop="category" width="150px"/>-->
          <!--          <el-table-column label="变比" align="center" prop="notes" />-->
          <el-table-column label="功率" align="center" prop="powerLevel" width="80px" />
          <el-table-column label="通断" align="center" prop="switchStatus" width="80px">
            <template slot-scope="scope">
              <span v-if="scope.row.switchStatus === 'on'" style="color: green;">通</span>
              <span v-else-if="scope.row.switchStatus === 'off'" style="color: red;">断</span>
              <span v-else>{{ scope.row.switchStatus }}</span>
            </template>
          </el-table-column>
          <!--          <el-table-column label="类型" align="center" prop="meterCategory" width="100px" />-->
          <el-table-column label="操作" align="center" class-name="small-padding fixed-width" width="150">
            <template slot-scope="scope">
              <el-button
                size="mini"
                type="text"
                icon="el-icon-edit"
                @click="handleUpdate(scope.row)"
                v-hasPermi="['system:meters:edit']"
              >修改
              </el-button>
              <el-button
                size="mini"
                type="text"
                icon="el-icon-delete"
                @click="handleDelete(scope.row)"
                v-hasPermi="['system:meters:remove']"
              >删除
              </el-button>
              <el-button
                size="mini"
                type="text"
                icon="el-icon-refresh"
                @click="handleMeterReading(scope.row)"
                v-hasPermi="['system:meters:read']"
              >抄表
              </el-button>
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

    <!-- 导入表格对话框 -->
    <el-dialog title="导入电表数据" :visible.sync="importDialogVisible" width="500px" append-to-body>
      <div class="import-container">
        <el-upload
          class="upload-demo"
          drag
          action="#"
          :auto-upload="false"
          :show-file-list="true"
          :on-change="handleFileChange"
          :before-upload="beforeUpload"
          :on-success="handleImportSuccess"
          :on-error="handleImportError"
          accept=".xlsx, .xls"
        >
          <i class="el-icon-upload"></i>
          <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
          <div class="el-upload__tip" slot="tip">只能上传 xlsx/xls 文件</div>
        </el-upload>

        <div class="template-download">
          <el-button
            type="success"
            plain
            icon="el-icon-download"
            size="mini"
            @click="downloadTemplate"
          >
            下载导入模板
          </el-button>
        </div>
      </div>

      <div slot="footer" class="dialog-footer">
        <el-button @click="closeImportDialog">取 消</el-button>
      </div>
    </el-dialog>

    <!-- 添加或修改电表管理对话框 -->
    <el-dialog :title="title" :visible.sync="open" width="500px" append-to-body :close-on-click-modal="false">
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="电表号" prop="meterNumber">
          <el-input v-model="form.meterNumber" placeholder="请输入电表号" />
        </el-form-item>
        <el-form-item label="收发器id" prop="meterType">
          <el-input v-model="form.meterType" placeholder="请输入收发器id" />
        </el-form-item>
        <el-form-item label="门牌号" prop="address">
          <el-input v-model="form.address" placeholder="请输入门牌号" />
        </el-form-item>
        <el-form-item label="户号" prop="householdNumber">
          <el-input v-model="form.householdNumber" placeholder="请输入户号" />
        </el-form-item>
        <!--        <el-form-item label="购电量" prop="totalPowerUsage">-->
        <!--          <el-input v-model="form.totalPowerUsage" placeholder="请输入购电量" />-->
        <!--        </el-form-item>-->
        <el-form-item label="剩余电量" prop="remainingPower">
          <el-input v-model="form.remainingPower" placeholder="请输入剩余电量" />
        </el-form-item>
        <!--        <el-form-item label="总购电量" prop="rechargePower">-->
        <!--          <el-input v-model="form.rechargePower" placeholder="请输入总购电量" />-->
        <!--        </el-form-item>-->
        <!--        <el-form-item label="余电总量" prop="initialValue">-->
        <!--          <el-input v-model="form.initialValue" placeholder="请输入余电总量" />-->
        <!--        </el-form-item>-->
        <el-form-item label="状态">
          <el-input v-model="form.status" placeholder="请输入状态" />
        </el-form-item>
        <el-form-item label="类别" prop="category">
          <el-input v-model="form.category" placeholder="请输入类别" />
        </el-form-item>
        <el-form-item label="变比" prop="notes">
          <el-select v-model="form.notes" placeholder="请选择变比">
            <el-option
              v-for="dict in ratioOptions"
              :key="dict.dictValue"
              :label="dict.dictLabel"
              :value="dict.dictValue"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="功率" prop="powerLevel">
          <el-select v-model="form.powerLevel" placeholder="请选择功率等级">
            <el-option
              v-for="dict in powerLevelOptions"
              :key="dict.dictValue"
              :label="dict.dictLabel"
              :value="dict.dictValue"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="通断" prop="switchStatus">
          <el-select v-model="form.switchStatus" placeholder="请选择通断状态">
            <el-option label="通" value="on"></el-option>
            <el-option label="断" value="off"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="类型" prop="meterCategory">
          <el-select v-model="form.meterCategory" placeholder="请选择电表类型" :loading="dictLoading">
            <el-option
              v-for="dict in electricTypeOptions"
              :key="dict.dictValue"
              :label="dict.dictLabel"
              :value="dict.dictValue"
            ></el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="submitForm">确 定</el-button>
        <el-button @click="cancel">取 消</el-button>
      </div>
    </el-dialog>

    <!-- 写表对话框 -->
    <el-dialog title="写剩余电量" :visible.sync="writeDialogVisible" width="400px" append-to-body
               :close-on-click-modal="false">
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

    <!-- 分合闸对话框 -->
    <el-dialog title="电表分合闸控制" :visible.sync="switchDialogVisible" width="400px" append-to-body
               :close-on-click-modal="false">
      <el-form ref="switchForm" :model="switchForm" label-width="100px">
        <el-form-item label="电表号">
          <el-input v-model="switchForm.meterNumber" disabled />
        </el-form-item>
        <el-form-item label="户号">
          <el-input v-model="switchForm.householdNumber" disabled />
        </el-form-item>
        <el-form-item label="控制命令" prop="switchCommand">
          <el-select v-model="switchForm.switchCommand" placeholder="请选择">
            <el-option label="分闸" value="10"></el-option>
            <el-option label="合闸" value="20"></el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="submitSwitchForm">确 定</el-button>
        <el-button @click="cancelSwitchDialog">取 消</el-button>
      </div>
    </el-dialog>

    <!-- 功率设置对话框 -->
    <el-dialog title="电表功率设置" :visible.sync="powerDialogVisible" width="400px" append-to-body
               :close-on-click-modal="false">
      <el-form ref="powerForm" :model="powerForm" label-width="100px">
        <el-form-item label="电表号">
          <el-input v-model="powerForm.meterNumber" disabled />
        </el-form-item>
        <el-form-item label="户号">
          <el-input v-model="powerForm.householdNumber" disabled />
        </el-form-item>
        <el-form-item label="功率设置" prop="powerSetting">
          <el-select v-model="powerForm.powerSetting" placeholder="请选择">
            <el-option
              v-for="dict in powerLevelOptions"
              :key="dict.dictValue"
              :label="dict.dictLabel"
              :value="dict.dictValue">
            </el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="submitPowerForm">确 定</el-button>
        <el-button @click="cancelPowerDialog">取 消</el-button>
      </div>
    </el-dialog>

    <!-- 批量分合闸对话框 -->
    <el-dialog title="批量电表分合闸控制" :visible.sync="batchSwitchDialogVisible" width="400px" append-to-body
               :close-on-click-modal="false">
      <el-form ref="batchSwitchForm" :model="batchSwitchForm" label-width="100px">
        <el-form-item label="控制命令" prop="switchCommand">
          <el-select v-model="batchSwitchForm.switchCommand" placeholder="请选择控制命令">
            <el-option label="分闸" value="10"></el-option>
            <el-option label="合闸" value="20"></el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="submitBatchSwitchForm">确 定</el-button>
        <el-button @click="cancelBatchSwitchDialog">取 消</el-button>
      </div>
    </el-dialog>

    <!-- 批量写表（导入Excel）对话框 -->
    <el-dialog
      title="批量写表（导入Excel）"
      :visible.sync="batchWriteImportDialogVisible"
      width="600px"
      append-to-body
    >
      <el-form :model="batchWriteForm" label-width="100px">
        <el-form-item label="选择父类">
          <el-select
            v-model="batchWriteForm.selectedParentIds"
            multiple
            placeholder="请选择父类"
            style="width: 100%"
          >
            <el-option
              v-for="parent in parentMeterTypes"
              :key="parent.id"
              :label="parent.typeName"
              :value="parent.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="照明补电">
          <el-input v-model="batchWriteForm.lighting" style="background:#fffbe6;border:1px solid #ffe58f;" />
        </el-form-item>
        <el-form-item label="插座补电">
          <el-input v-model="batchWriteForm.socket" style="background:#e6fffb;border:1px solid #87e8de;" />
        </el-form-item>
        <el-form-item label="单户表补电">
          <el-input v-model="batchWriteForm.general" style="background:#f6ffed;border:1px solid #b7eb8f;" />
        </el-form-item>
        <el-form-item label="导入Excel">
          <el-upload
            :auto-upload="false"
            :show-file-list="true"
            :on-change="handleBatchWriteFileChange"
            accept=".xlsx"
          >
            <el-button slot="trigger" type="primary">选择文件</el-button>
            <div slot="tip" class="el-upload__tip">请上传模板格式的Excel文件</div>
          </el-upload>
          <el-button
            type="success"
            @click="downloadBatchWriteTemplate"
            icon="el-icon-download"
            plain
            size="mini"
            :disabled="!batchWriteForm.selectedParentIds || batchWriteForm.selectedParentIds.length === 0"
          >
            下载模板
          </el-button>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="batchWriteImportDialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="submitBatchWriteImport">批量写表</el-button>
      </div>
    </el-dialog>

    <!-- 批量扣电（导入Excel）对话框 -->
    <el-dialog
      title="批量扣电（导入Excel）"
      :visible.sync="deductImportDialogVisible"
      width="600px"
      append-to-body
    >
      <el-form :model="deductForm" label-width="100px">
        <el-form-item label="导入Excel">
          <el-upload
            :auto-upload="false"
            :show-file-list="true"
            :on-change="handleDeductFileChange"
            accept=".xlsx"
          >
            <el-button slot="trigger" type="primary">选择文件</el-button>
            <div slot="tip" class="el-upload__tip">
              Excel格式：第1列=门牌号，第2列=电表号，第3列=户号，第4列=扣电量（正数），第5列=收发器号
            </div>
          </el-upload>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="deductImportDialogVisible = false">取 消</el-button>
        <el-button type="warning" @click="submitDeductImport">批量扣电</el-button>
      </div>
    </el-dialog>

    <!-- 批量补助电（导入Excel）对话框 -->
    <el-dialog
      title="批量补助电（导入Excel）"
      :visible.sync="subsidyImportDialogVisible"
      width="600px"
      append-to-body
    >
      <el-form :model="subsidyForm" label-width="100px">
        <el-form-item label="导入Excel">
          <el-upload
            :auto-upload="false"
            :show-file-list="true"
            :on-change="handleSubsidyFileChange"
            accept=".xlsx"
          >
            <el-button slot="trigger" type="primary">选择文件</el-button>
            <div slot="tip" class="el-upload__tip">
              Excel格式：第1列=门牌号，第2列=电表号，第3列=户号，第4列=充值电量（正数），第5列=收发器号
            </div>
          </el-upload>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="subsidyImportDialogVisible = false">取 消</el-button>
        <el-button type="success" @click="submitSubsidyImport">批量补助电</el-button>
      </div>
    </el-dialog>
      </div>
    </div>
  </div>
</template>

<script>
import {
  listMeters,
  getMeters,
  delMeters,
  addMeters,
  updateMeters,
  exportMeters,
  readMeter,
  writeMeter,
  switchControl,
  setPower,
  syncData,
  downloadTemplate,
  importMeters,
  batchWriteMeter,
  batchSwitchControl,
  multiWriteMeter,
  multiSwitchControl,
  syncSbinfo,
  syncSbinfo250,
  syncMeterCategory,
  readByTransceiver,
  downloadBatchWriteTemplate,
  batchWriteImport,
  batchDeductImport,
  batchSubsidyImport,
  resetMeterError,
} from '@/api/system/meters';
import { listMeterType, getMeterTypeTree } from '@/api/system/meterType';
import MeterTypeSelector from '@/components/MeterTypeSelector';
import input from 'element-ui/packages/input';

export default {
  name: 'Meters',
  computed: {
    input() {
      return input
    }
  },
  components: {
    MeterTypeSelector,
  },
  data() {
    return {
      // 显示导入表格的对话框
      importDialogVisible: false,
      // 导入表格的相关状态
      importFile: null,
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
      title: '',
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        meterType: null, // 电表类型
        queryType: 'exact', // 查询类型：fuzzy(模糊) 或 exact(精准)
        currentPage: 1,
        pageSize: 500,
        address: null,        // 新增查询字段
        initialValue: null,  // 新增查询字段
        meterNumber: null,
        householdNumber: null,
        totalPowerUsage: null,
        remainingPower: null,
        rechargePower: null,
        lastReadingTime: null,
        status: null,
        category: null,
        meterCategory: null,  // 电表类别
        switchStatus: null,   // 通断状态
        notes: null,
        sortField: 'lastReadingTime',  // 排序字段
        sortOrder: null,  // 排序方向：desc(降序), asc(升序), null(默认)
      },
      // 分页选项
      pageSizes: [50, 200, 500],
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
        status: '0',
        category: null,
        notes: null,
        address: null,        // 新增表单字段
        initialValue: null,    // 新增表单字段
        powerLevel: null,     // 功率等级
        switchStatus: null,   // 通断状态
        meterCategory: null,  // 电表类型
      },
      // 表单校验
      rules: {},
      writeDialogVisible: false,
      writeForm: {
        meterNumber: null,
        householdNumber: null,
        remainingPower: null,
      },
      switchDialogVisible: false,
      switchForm: {
        meterNumber: null,
        householdNumber: null,
        switchCommand: null,
      },
      powerDialogVisible: false,
      powerForm: {
        meterNumber: null,
        householdNumber: null,
        powerSetting: null,
      },
      selectedId: null, // 新增选中行ID跟踪字段
      // 字典相关
      electricTypeOptions: [], // 电表类型字典选项
      powerLevelOptions: [], // 功率等级字典选项
      ratioOptions: [], // 变比字典选项
      dictLoading: false, // 字典加载状态
      // 批量操作相关
      selectedMeterInfo: {
        meterNumber: null,
        meterType: null,
      },
      batchSwitchDialogVisible: false,
      batchSwitchForm: {
        switchCommand: null,
      },
      batchWriteImportDialogVisible: false,
      batchWriteForm: {
        selectedParentIds: [],
        lighting: null,
        socket: null,
        general: null,
        file: null,
      },
      deductImportDialogVisible: false,
      deductForm: {
        file: null,
      },
      subsidyImportDialogVisible: false,
      subsidyForm: {
        file: null,
      },
      parentMeterTypes: [], // 父类meter type列表
      // 树形结构相关
      meterTypeTree: [], // 收发器类型树形数据
      treeProps: {
        children: 'children',
        label: 'typeName'
      },
      currentSelectedMeterType: null, // 当前选中的收发器类型

    };
  },
  created() {
    this.getList();
    this.loadElectricTypeDict(); // 加载电表类型字典
    this.loadPowerLevelDict(); // 加载功率等级字典
    this.loadRatioDict(); // 加载变比字典
    this.loadParentMeterTypes(); // 加载父类meter type
    this.loadMeterTypeTree(); // 加载收发器类型树
  },
  methods: {

    /** 处理抄表按钮的点击 */
    handleMeterReading(row) {
      let meterNumber;
      let householdNumber;
      let meterType;  // 用于存储收发器id（meterType）

      // 如果传入了行数据，直接使用行的电表号和户号
      if (row && row.meterNumber) {
        meterNumber = row.meterNumber;
        householdNumber = row.householdNumber;
        meterType = row.meterType;  // 获取收发器ID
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
          meterType = selectedRow.meterType;  // 获取收发器ID
        } else {
          meterNumber = this.selectedMeterNumber;
        }
      }

      this.$modal.confirm('确定执行抄表操作吗？').then(() => {
        console.log('传递的电表号: ', meterNumber, '户号: ', householdNumber, '收发器id: ', meterType);  // 打印电表号和户号

        // 立即显示发送成功消息
        this.$modal.msgSuccess('发送抄表指令成功');

        // 后台执行抄表操作，不等待结果
        readMeter(meterNumber, householdNumber, meterType).then(response => {
          console.log('抄表响应:', response);

          // 只有在明显错误时才显示错误信息
          if (response && response.code !== 200 && response !== '抄表成功' && response !== 'OK!' && !(response.data && (response.data === '抄表成功' || response.data === 'OK!'))) {
            let errorMsg = response;
            if (typeof response === 'object') {
              errorMsg = response.data || response.msg || response.message || JSON.stringify(response);
            }
            this.$modal.msgError(errorMsg);
          }

          // 无论成功失败都刷新列表
          this.getList();
        }).catch((error) => {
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
        status: '0',
        category: null,
        notes: null,
        address: null,        // 新增表单字段
        initialValue: null,    // 新增表单字段
        powerLevel: null,     // 功率等级
        switchStatus: null,   // 通断状态
        meterCategory: null,  // 电表类型
      };
    },
    // 处理电表类型选择变化
    handleMeterTypeChange(value, queryType) {
      // 设置查询类型：父类使用模糊查询，子类使用精确查询
      this.queryParams.queryType = queryType || 'exact';
      // 自动执行查询
      this.handleQuery();
    },

    // 查询电表管理列表
    handleQuery() {
      let meterType = this.queryParams.meterType;

      // 确保只传递一个选中的值（父级或子集）
      if (meterType) {
        this.queryParams.meterType = meterType;
      }

      // 确保日期范围有效
      if (this.queryParams.lastReadingTime && this.queryParams.lastReadingTime.length === 2) {
        this.queryParams.lastReadingTime = [
          new Date(this.queryParams.lastReadingTime[0]),
          new Date(this.queryParams.lastReadingTime[1]),
        ];
      }

      this.getList();
    }
    ,
    // 格式化日期为符合DATETIME格式的字符串
    formatDate(date) {
      // 检查传入的date是否是有效的Date对象
      if (Object.prototype.toString.call(date) !== '[object Date]' || isNaN(date)) {
        // 如果传入的是字符串或无效日期，则尝试将它转换为Date对象
        date = new Date(date);
      }

      // 确保转换后的date是有效的Date对象
      if (Object.prototype.toString.call(date) === '[object Date]' && !isNaN(date)) {
        return date.toISOString().slice(0, 19).replace('T', ' ');  // 格式化为 'yyyy-MM-dd HH:mm:ss'
      } else {
        console.error('Invalid date:', date);
        return null;  // 如果无法转换为有效日期，返回null
      }
    },

    /** 重置按钮操作 */
    resetQuery() {
      this.resetForm('queryForm');
      // 重置所有查询条件为空
      this.queryParams = {
        meterType: null,
        queryType: 'exact',
        currentPage: 1,
        pageSize: 500,
        address: null,
        initialValue: null,
        meterNumber: null,
        householdNumber: null,
        totalPowerUsage: null,
        remainingPower: null,
        rechargePower: null,
        lastReadingTime: null,
        status: null,
        category: null,
        meterCategory: null,
        switchStatus: null,
        notes: null,
        sortField: 'lastReadingTime',
        sortOrder: null,
      };
      this.handleQuery();
    },

    /** 切换排序状态 */
    toggleSort() {
      if (this.queryParams.sortOrder === null) {
        this.queryParams.sortOrder = 'desc';
      } else if (this.queryParams.sortOrder === 'desc') {
        this.queryParams.sortOrder = 'asc';
      } else if (this.queryParams.sortOrder === 'asc') {
        this.queryParams.sortOrder = null;
      }
      this.handleQuery();
    },

    /** 获取排序图标 */
    getSortIcon() {
      if (this.queryParams.sortOrder === 'desc') {
        return 'el-icon-sort-down';
      } else if (this.queryParams.sortOrder === 'asc') {
        return 'el-icon-sort-up';
      } else {
        return 'el-icon-sort';
      }
    },

    /** 获取排序提示文字 */
    getSortTitle() {
      if (this.queryParams.sortOrder === 'desc') {
        return '当前：降序排列，点击切换为升序';
      } else if (this.queryParams.sortOrder === 'asc') {
        return '当前：升序排列，点击切换为默认';
      } else {
        return '当前：默认排列，点击切换为降序';
      }
    },
    // 在handleSelectionChange方法中保存选中的电表号
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.id);
      this.single = selection.length !== 1;
      this.multiple = !selection.length;

      if (selection.length > 0) {
        const selectedMeter = selection[0];
        this.selectedId = selectedMeter.id; // 保存选中行ID
        this.selectedMeterNumber = selectedMeter.meterNumber;  // 保存电表号
        this.selectedHouseholdNumber = selectedMeter.householdNumber;  // 保存户号
        this.selectedMeterType = selectedMeter.meterType;  // 保存收发器id

        // 检查所有选中的电表是否具有相同的电表号和收发器ID
        const firstMeter = selection[0];
        const allSameMeterInfo = selection.every(meter =>
          meter.meterNumber === firstMeter.meterNumber &&
          meter.meterType === firstMeter.meterType,
        );

        if (allSameMeterInfo) {
          // 如果选中的电表都是相同电表号和收发器ID，启用批量操作
          this.selectedMeterInfo.meterNumber = firstMeter.meterNumber;
          this.selectedMeterInfo.meterType = firstMeter.meterType;
        } else {
          // 否则禁用批量操作
          this.selectedMeterInfo.meterNumber = null;
          this.selectedMeterInfo.meterType = null;
        }

        console.log('选中的电表号: ', this.selectedMeterNumber, '选中的户号: ', this.selectedHouseholdNumber, '选中的收发器id: ', this.selectedMeterType);
        console.log('批量操作信息: ', this.selectedMeterInfo);
      } else {
        // 没有选中任何项时，清空批量操作信息
        this.selectedMeterInfo.meterNumber = null;
        this.selectedMeterInfo.meterType = null;
      }
    },
    /** 新增按钮操作 */
    handleAdd() {
      this.reset();
      this.open = true;
      this.title = '添加电表管理';
    },
    /** 修改按钮操作 */
    handleUpdate(row) {
      this.reset();
      const id = row.id || this.ids;
      getMeters(id).then(response => {
        this.form = response.data;
        this.open = true;
        this.title = '修改电表管理';
      });
    },
    /** 提交按钮 */
    submitForm() {
      this.$refs['form'].validate(valid => {
        if (valid) {
          if (this.form.id != null) {
            updateMeters(this.form).then(response => {
              // 严格按照后端响应处理
              if (response && response.code === 200) {
                this.$modal.msgSuccess(response.msg || '修改成功');
              } else {
                this.$modal.msgSuccess('修改成功');
              }
              this.open = false;
              this.getList();
            }).catch(error => {
              this.$modal.msgError(error.message || '修改失败');
            });
          } else {
            addMeters(this.form).then(response => {
              // 严格按照后端响应处理
              if (response && response.code === 200) {
                this.$modal.msgSuccess(response.msg || '新增成功');
              } else {
                this.$modal.msgSuccess('新增成功');
              }
              this.open = false;
              this.getList();
            }).catch(error => {
              this.$modal.msgError(error.message || '新增失败');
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
      }).then(response => {
        // 严格按照后端响应处理
        if (response && response.code === 200) {
          this.$modal.msgSuccess(response.msg || '删除成功');
        } else {
          this.$modal.msgSuccess('删除成功');
        }
        this.getList();
      }).catch(error => {
        if (error && error.message) {
          this.$modal.msgError(error.message);
        }
      });
    },
    // 写表对话框
    handleWriteMeter() {
      if (!this.selectedId) {
        this.$modal.msgError('请先选择电表');
        return;
      }

      const selectedMeter = this.metersList.find(item => item.id === this.selectedId);
      if (!selectedMeter) {
        this.$modal.msgError('未找到选中的电表数据');
        return;
      }

      this.writeForm.meterNumber = selectedMeter.meterNumber;
      this.writeForm.householdNumber = selectedMeter.householdNumber;
      this.writeForm.remainingPower = selectedMeter.remainingPower;
      this.writeForm.meterType = selectedMeter.meterType;

      this.writeDialogVisible = true;
    },
    handleSwitchControl() {
      if (!this.selectedId) {
        this.$modal.msgError('请先选择电表');
        return;
      }

      const selectedMeter = this.metersList.find(item => item.id === this.selectedId);
      if (!selectedMeter) {
        this.$modal.msgError('未找到选中的电表数据');
        return;
      }

      this.switchForm.meterNumber = selectedMeter.meterNumber;
      this.switchForm.householdNumber = selectedMeter.householdNumber;
      this.switchForm.meterType = selectedMeter.meterType;

      this.switchDialogVisible = true;
    },
    handlePowerSetting() {
      if (!this.selectedId) {
        this.$modal.msgError('请先选择电表');
        return;
      }

      const selectedMeter = this.metersList.find(item => item.id === this.selectedId);
      if (!selectedMeter) {
        this.$modal.msgError('未找到选中的电表数据');
        return;
      }

      this.powerForm.meterNumber = selectedMeter.meterNumber;
      this.powerForm.householdNumber = selectedMeter.householdNumber;
      this.powerForm.meterType = selectedMeter.meterType;

      this.powerDialogVisible = true;
    },
    // 手动同步方法
    handleManualSync() {
      // 显示加载中的提示
      const loadingInstance = this.$loading({
        lock: true,
        text: '同步中，请稍候...',
        spinner: 'el-icon-loading',
        background: 'rgba(0, 0, 0, 0.7)',
      });

      // 调用手动同步接口
      syncData()
        .then((response) => {
          loadingInstance.close(); // 关闭加载提示

          // 严格按照后端响应处理
          if (response && response.code === 200) {
            this.$modal.msgSuccess(response.msg || '手动同步成功');
            this.getList();  // 刷新数据列表
          } else {
            let errorMsg = '同步失败';
            if (response && response.msg) {
              errorMsg = '同步失败: ' + response.msg;
            } else if (typeof response === 'string') {
              errorMsg = response;
            }
            this.$modal.msgError(errorMsg);
          }
        })
        .catch((error) => {
          loadingInstance.close(); // 关闭加载提示
          this.$modal.msgError(error.message || '手动同步请求失败');
          console.error(error);
        });
    },

    submitWriteForm() {
      // 1. 必填校验
      if (!this.writeForm.remainingPower) {
        this.$modal.msgError('请输入剩余电量');
        return;
      }

      // 确保将 meterType 传递给后端
      const { meterNumber, householdNumber, remainingPower, meterType } = this.writeForm;

      // 立即显示发送成功消息
      this.$modal.msgSuccess('发送写表指令成功');
      this.writeDialogVisible = false;

      // 后台执行写表操作，不等待结果
      writeMeter(meterNumber, householdNumber, remainingPower, meterType).then(response => {
        console.log('写表响应:', response);

        // 只有在明显错误时才显示错误信息
        if (response !== '写表成功' && response !== 'OK!' && !(response.data && (response.data === '写表成功' || response.data === 'OK!'))) {
          let errorMsg = response;
          if (typeof response === 'object') {
            errorMsg = response.data || response.msg || response.message || JSON.stringify(response);
          }
          this.$modal.msgError(errorMsg);
        }

        // 无论成功失败都刷新列表
        this.getList();
      }).catch((error) => {
        console.error('写表请求失败:', error);
        this.$modal.msgError(error.message || '写表请求失败，请检查网络连接');
      });
    },
    submitSwitchForm() {
      // 必填校验
      if (!this.switchForm.switchCommand) {
        this.$modal.msgError('请选择控制命令');
        return;
      }

      // 显示加载中提示
      const loadingInstance = this.$loading({
        lock: true,
        text: '处理中，请稍候...',
        spinner: 'el-icon-loading',
        background: 'rgba(0, 0, 0, 0.7)',
      });

      // 确保将 meterType 传递给后端
      const { meterNumber, householdNumber, switchCommand, meterType } = this.switchForm;
      switchControl(meterNumber, householdNumber, switchCommand, meterType).then(response => {
        loadingInstance.close();
        console.log('分合闸响应:', response);

        // 严格按照后端响应处理
        if (response && response.code === 200) {
          this.$modal.msgSuccess(response.msg || '操作成功');
          this.switchDialogVisible = false;
          this.getList();
        } else if (response === '操作成功' || response === '分合闸成功' || response === 'OK!' || (response.data && (response.data === '操作成功' || response.data === '分合闸成功' || response.data === 'OK!'))) {
          this.$modal.msgSuccess('操作成功');
          this.switchDialogVisible = false;
          this.getList();
        } else {
          let errorMsg = response;
          if (typeof response === 'object') {
            errorMsg = response.data || response.msg || response.message || JSON.stringify(response);
          }
          this.$modal.msgError(errorMsg);
        }
      }).catch((error) => {
        loadingInstance.close();
        console.error('分合闸请求失败:', error);
        this.$modal.msgError(error.message || '分合闸请求失败，请检查网络连接');
      });
    }
    ,
    submitPowerForm() {
      // 必填校验
      if (!this.powerForm.powerSetting) {
        this.$modal.msgError('请选择功率设置');
        return;
      }

      // 显示加载中提示
      const loadingInstance = this.$loading({
        lock: true,
        text: '设置中，请稍候...',
        spinner: 'el-icon-loading',
        background: 'rgba(0, 0, 0, 0.7)',
      });

      // 确保将 meterType 传递给后端
      const { meterNumber, householdNumber, powerSetting, meterType } = this.powerForm;
      setPower(meterNumber, householdNumber, powerSetting, meterType).then(response => {
        loadingInstance.close();
        console.log('功率设置响应:', response);

        // 严格按照后端响应处理
        if (response && response.code === 200) {
          this.$modal.msgSuccess(response.msg || '功率设置成功');
          this.powerDialogVisible = false;
          this.getList();
        } else if (response === '设置成功' || response === '功率设置成功' || response === 'OK!' || (response.data && (response.data === '设置成功' || response.data === '功率设置成功' || response.data === 'OK!'))) {
          this.$modal.msgSuccess('功率设置成功');
          this.powerDialogVisible = false;
          this.getList();
        } else {
          let errorMsg = response;
          if (typeof response === 'object') {
            errorMsg = response.data || response.msg || response.message || JSON.stringify(response);
          }
          this.$modal.msgError(errorMsg);
        }
      }).catch((error) => {
        loadingInstance.close();
        console.error('功率设置请求失败:', error);
        this.$modal.msgError(error.message || '功率设置请求失败，请检查网络连接');
      });
    }
    ,
    cancelWriteDialog() {
      this.writeDialogVisible = false;
      this.resetWriteForm();
    },
    cancelSwitchDialog() {
      this.switchDialogVisible = false;
      this.resetSwitchForm();
    },
    cancelPowerDialog() {
      this.powerDialogVisible = false;
      this.resetPowerForm();
    },
    resetWriteForm() {
      this.writeForm = {
        meterNumber: null,
        householdNumber: null,
        remainingPower: null,
      };
      this.resetForm('writeForm');
    },
    resetSwitchForm() {
      this.switchForm = {
        meterNumber: null,
        householdNumber: null,
        switchCommand: null,
      };
      // 不需要调用this.resetForm，因为该组件不一定存在
    },
    resetPowerForm() {
      this.powerForm = {
        meterNumber: null,
        householdNumber: null,
        powerSetting: null,
      };
      // 不需要调用this.resetForm，因为该组件不一定存在
    },

    // 打开导入对话框
    openImportDialog() {
      this.importDialogVisible = true;
    },

    // 处理文件选择变化
    handleFileChange(file) {
      this.importFile = file.raw;
      // 自动触发上传
      this.submitImport();
    },

    // 上传文件前校验
    beforeUpload(file) {
      const isExcel = file.name.endsWith('.xlsx');
      if (!isExcel) {
        this.$modal.msgError('请上传正确的Excel文件(.xlsx格式)');
        return false;
      }
      return true;
    },

    // 导入成功后的处理
    handleImportSuccess(response) {
      if (response === '导入成功') {
        this.$modal.msgSuccess('导入成功');
        this.importDialogVisible = false;
        this.getList();  // 更新表格
      } else {
        this.$modal.msgError(response || '导入失败');
      }
    },

    // 导入失败后的处理
    handleImportError(error) {
      this.$modal.msgError(error.message || '文件上传失败，请检查文件格式');
    },

    // 导入文件提交
    submitImport() {
      if (!this.importFile) {
        this.$modal.msgError('请先选择文件');
        return;
      }

      // 显示加载中提示
      const loadingInstance = this.$loading({
        lock: true,
        text: '导入中，请稍候...',
        spinner: 'el-icon-loading',
        background: 'rgba(0, 0, 0, 0.7)',
      });

      // 使用 importMeters 方法来进行导入
      importMeters(this.importFile).then(response => {
        loadingInstance.close();

        // 严格按照后端响应处理
        if (response && response.code === 200) {
          this.$modal.msgSuccess(response.msg || '导入成功');
          this.importDialogVisible = false;
          this.getList();
        } else if (response === '导入成功') {
          this.$modal.msgSuccess('导入成功');
          this.importDialogVisible = false;
          this.getList();
        } else {
          let errorMsg = '导入失败';
          if (typeof response === 'object' && response.msg) {
            errorMsg = response.msg;
          } else if (typeof response === 'string') {
            errorMsg = response;
          }
          this.$modal.msgError(errorMsg);
        }
      }).catch(error => {
        loadingInstance.close();
        this.$modal.msgError(error.message || '文件上传失败，请检查文件格式');
      });
    },

    closeImportDialog() {
      this.importDialogVisible = false;
    },
    // 下载模板
    downloadTemplate() {
      downloadTemplate().then(response => {
        // 创建一个临时的 <a> 标签来触发文件下载
        const blob = response;
        const link = document.createElement('a');
        const url = window.URL.createObjectURL(blob);
        link.href = url;
        link.download = '电表管理模板.xlsx';  // 设置下载的文件名
        link.click();
        window.URL.revokeObjectURL(url);  // 释放 URL 对象
      }).catch(error => {
        this.$modal.msgError('下载模板失败: ' + error.message);
      });
    },
    // 跳转到用电记录查询页面
    handleElectricUsage() {
      this.$router.push('/owner/electricUsage');
    },

    // 批量写表(清零)
    handleBatchWriteMeter() {
      if (this.ids.length === 0) {
        this.$modal.msgError('请先选择需要操作的电表');
        return;
      }

      // 获取选中的电表信息
      const selectedMeters = this.metersList.filter(meter => this.ids.includes(meter.id));

      this.$modal.confirm(`确认要对选中的 ${selectedMeters.length} 个电表进行批量写表(清零)操作吗？`).then(() => {
        // 立即显示发送成功消息
        this.$modal.msgSuccess('批量写表指令已发送，系统正在后台处理');

        // 构造批量写表参数
        const meterParams = selectedMeters.map(meter => ({
          meterNumber: meter.meterNumber,
          householdNumber: meter.householdNumber,
          remainingPower: 0, // 清零操作
          meterType: meter.meterType,
        }));

        // 后台执行批量写表操作，不等待结果
        multiWriteMeter(meterParams).then(response => {
          console.log('批量写表响应:', response);
          // 不显示任何响应消息，让后端慢慢处理
        }).catch(error => {
          console.error('批量写表请求失败:', error);
        });
      });
    },

    // 乱码清零处理方法
    handleErrorReset() {
      if (this.ids.length === 0) {
        this.$modal.msgError('请先选择需要操作的电表');
        return;
      }

      const row = this.metersList.find(meter => meter.id === this.ids[0]);
      if (!row) {
        this.$modal.msgError('未找到选中的电表信息');
        return;
      }

      this.$modal.confirm(`确认要对电表号为 ${row.meterNumber} 的电表进行乱码清零操作吗？此操作将清零该电表的所有32个户号。`).then(() => {
        this.loading = true;
        // 调用乱码清零API
        resetMeterError(row.meterNumber, row.meterType).then(response => {
          this.$modal.msgSuccess('乱码清零操作已发送，系统正在后台处理所有32个户号');
          this.loading = false;
        }).catch(error => {
          console.error('乱码清零操作失败:', error);
          this.loading = false;
          this.$modal.msgError('乱码清零操作失败: ' + (error.message || '未知错误'));
        });
      });
    },

    // 批量分合闸
    handleBatchSwitchControl() {
      if (this.ids.length === 0) {
        this.$modal.msgError('请先选择需要操作的电表');
        return;
      }

      // 重置表单并显示对话框
      this.batchSwitchForm.switchCommand = null;
      this.batchSwitchDialogVisible = true;
    },

    // 提交批量分合闸表单
    submitBatchSwitchForm() {
      if (!this.batchSwitchForm.switchCommand) {
        this.$modal.msgError('请选择控制命令');
        return;
      }

      // 获取选中的电表信息
      const selectedMeters = this.metersList.filter(meter => this.ids.includes(meter.id));

      // 显示加载状态
      this.$modal.loading('批量分合闸正在处理中，请稍候...');
      this.batchSwitchDialogVisible = false;

      // 构造批量分合闸参数
      const switchParams = selectedMeters.map(meter => ({
        meterNumber: meter.meterNumber,
        householdNumber: meter.householdNumber,
        switchCommand: this.batchSwitchForm.switchCommand,
        meterType: meter.meterType,
      }));

      // 等待后端响应式处理结果（约50秒）
      multiSwitchControl(switchParams).then(response => {
        this.$modal.closeLoading();
        console.log('批量分合闸响应:', response);

        // 检查响应数据格式
        if (response && response.data) {
          // 解析成功失败数量
          const resultText = response.data;
          const successMatch = resultText.match(/成功:\s*(\d+)/);
          const failMatch = resultText.match(/失败:\s*(\d+)/);

          const successCount = successMatch ? parseInt(successMatch[1]) : 0;
          const failCount = failMatch ? parseInt(failMatch[1]) : 0;
          const totalCount = successCount + failCount;

          if (failCount === 0) {
            this.$modal.msgSuccess(`批量分合闸完成！总共${totalCount}个电表，全部操作成功`);
          } else if (successCount === 0) {
            this.$modal.msgError(`批量分合闸完成！总共${totalCount}个电表，全部操作失败`);
          } else {
            this.$modal.msgWarning(`批量分合闸完成！总共${totalCount}个电表，成功${successCount}个，失败${failCount}个`);
          }
        } else if (response && response.msg) {
          this.$modal.msgSuccess(response.msg);
        } else {
          this.$modal.msgSuccess('批量分合闸操作完成');
        }

        // 刷新列表
        this.getList();
      }).catch((error) => {
        this.$modal.closeLoading();
        console.error('批量分合闸请求失败:', error);

        // 显示详细错误信息
        let errorMsg = '批量分合闸操作失败';
        if (error.response && error.response.data && error.response.data.msg) {
          errorMsg = error.response.data.msg;
        } else if (error.message) {
          errorMsg = error.message;
        }
        this.$modal.msgError(errorMsg);
      });
    },

    // 取消批量分合闸对话框
    cancelBatchSwitchDialog() {
      this.batchSwitchDialogVisible = false;
      this.resetBatchSwitchForm();
    },

    // 重置批量分合闸表单
    resetBatchSwitchForm() {
      this.batchSwitchForm = {
        switchCommand: null,
      };
    },

    // 加载电表类型字典
    loadElectricTypeDict() {
      this.dictLoading = true;
      this.getDicts('electric').then(response => {
        this.electricTypeOptions = response.data;
        this.dictLoading = false;
      }).catch(error => {
        console.error('加载电表类型字典失败:', error);
        this.dictLoading = false;
      });
    },
    // 加载功率等级字典
    loadPowerLevelDict() {
      this.getDicts('electric_power_level').then(response => {
        this.powerLevelOptions = response.data;
      }).catch(error => {
        console.error('加载功率等级字典失败:', error);
      });
    },
    // 加载变比字典
    loadRatioDict() {
      this.getDicts('electric_ratio').then(response => {
        this.ratioOptions = response.data;
      }).catch(error => {
        console.error('加载变比字典失败:', error);
      });
    },

    // 加载父类meter type
    loadParentMeterTypes() {
      listMeterType({ parentId: null }).then(response => {
        this.parentMeterTypes = response.rows.filter(item => !item.parentId || item.parentId === 0);
      }).catch(error => {
        console.error('加载父类meter type失败:', error);
      });
    },

    /** 同步sbinfo数据（252数据库） */
    handleSyncSbinfo() {
      this.$modal.confirm('确定要同步sbinfo表数据到electric_meters表吗？此操作将从远程数据库192.168.41.252获取数据并更新本地数据库。').then(() => {
        syncSbinfo().then(response => {
          this.$modal.msgSuccess('同步请求已发送，数据正在后台同步中');
        }).catch(error => {
          console.error('同步sbinfo数据失败:', error);
          this.$modal.msgError('同步失败：' + (error.message || '网络错误'));
        });
      }).catch(() => {
        // 用户取消操作
      });
    },

    /** 同步250数据库sbinfo数据 */
    handleSyncSbinfo250() {
      this.$modal.confirm('确定要同步250数据库的sbinfo表数据到electric_meters表吗？此操作将从远程数据库192.168.41.250获取数据并更新本地数据库。').then(() => {
        syncSbinfo250().then(response => {
          this.$modal.msgSuccess('同步请求已发送，数据正在后台同步中(250数据库)');
          // 同步完成后刷新列表
          this.getList();
        }).catch(error => {
          console.error('同步250数据库sbinfo数据失败:', error);
          this.$modal.msgError('同步失败：' + (error.message || '网络错误'));
        });
      }).catch(() => {
        // 用户取消操作
      });
    },

    /** 同步电表类型 */
    handleSyncMeterCategory() {
      this.$modal.confirm('确定要同步电表类型吗？此操作将通过address匹配usrinfo表的mph字段，获取jb字段来更新meter_category。').then(() => {
        syncMeterCategory().then(response => {
          this.$modal.msgSuccess('类型同步请求已发送，数据正在后台同步中');
          // 同步完成后刷新列表
          this.getList();
        }).catch(error => {
          console.error('同步电表类型失败:', error);
          this.$modal.msgError('类型同步失败：' + (error.message || '网络错误'));
        });
      }).catch(() => {
        // 用户取消操作
      });
    },

    /** 收发器抄表 */
    handleTransceiverReading() {
      if (!this.selectedMeterType) {
        this.$modal.msgError('请先选择一条记录');
        return;
      }

      this.$modal.confirm('确定要对收发器ID "' + this.selectedMeterType + '" 下的所有电表进行抄表吗？').then(() => {
        // 立即显示指令已发送消息
        this.$modal.msgSuccess('收发器抄表指令已发送，系统正在后台处理');

        // 后台执行收发器抄表操作，不等待结果
        readByTransceiver(this.selectedMeterType).then(response => {
          console.log('收发器抄表响应:', response);
          // 不显示任何响应消息，让后端慢慢处理
        }).catch(error => {
          console.error('收发器抄表请求失败:', error);
          // 只在网络错误等明显问题时显示错误
          if (error.message && error.message.includes('网络')) {
            this.$modal.msgError('网络连接失败，请检查网络状态');
          }
        });
      }).catch(() => {
        // 用户取消操作
      });
    },
    openBatchWriteImportDialog() {
      this.batchWriteImportDialogVisible = true;
      // 重置表单
      this.batchWriteForm = {
        selectedParentIds: [],
        lighting: null,
        socket: null,
        general: null,
        file: null,
      };
    },
    handleBatchWriteFileChange(file) {
      this.batchWriteForm.file = file.raw;
    },
    downloadBatchWriteTemplate() {
      if (!this.batchWriteForm.selectedParentIds || this.batchWriteForm.selectedParentIds.length === 0) {
        this.$modal.msgError('请先选择父类');
        return;
      }

      downloadBatchWriteTemplate(this.batchWriteForm.selectedParentIds).then(response => {
        console.log('API响应:', response);
        console.log('响应数据类型:', typeof response.data);
        console.log('响应数据是否为Blob:', response.data instanceof Blob);

        const blob = response.data;

        // 验证blob是否有效
        if (!blob || !(blob instanceof Blob)) {
          console.error('无效的blob数据:', blob);
          this.$modal.msgError('下载失败：服务器返回的数据格式不正确');
          return;
        }

        const link = document.createElement('a');
        const url = window.URL.createObjectURL(blob);
        link.href = url;

        // 从响应头获取文件名，如果没有则使用默认名称
        let filename = '补助电模板.xlsx';
        try {
          // 尝试从Content-Disposition头获取文件名
          const contentDisposition = response.headers['content-disposition'];
          console.log('Content-Disposition头:', contentDisposition);

          if (contentDisposition) {
            // 支持RFC 5987格式的文件名 (filename*=UTF-8''encoded_filename)
            const rfc5987Match = contentDisposition.match(/filename\*=UTF-8''(.+)/);
            if (rfc5987Match && rfc5987Match[1]) {
              filename = decodeURIComponent(rfc5987Match[1]);
              console.log('从RFC 5987格式解析的文件名:', filename);
            } else {
              // 回退到标准格式
              const filenameMatch = contentDisposition.match(/filename=(.+)/);
              if (filenameMatch && filenameMatch[1]) {
                filename = filenameMatch[1].replace(/"/g, ''); // 移除引号
                console.log('从标准格式解析的文件名:', filename);
              }
            }
          }
        } catch (error) {
          console.warn('无法获取动态文件名，使用默认名称:', error);
        }

        console.log('最终使用的文件名:', filename);
        link.download = filename;
        link.click();
        window.URL.revokeObjectURL(url);
      }).catch(error => {
        console.error('下载模板失败:', error);
        this.$modal.msgError('下载模板失败: ' + (error.message || '网络错误'));
      });
    },
    submitBatchWriteImport() {
      if (!this.batchWriteForm.lighting || !this.batchWriteForm.socket || !this.batchWriteForm.general || !this.batchWriteForm.file) {
        this.$modal.msgError('请填写所有剩余电量并上传Excel文件');
        return;
      }
      const formData = new FormData();
      formData.append('lighting', this.batchWriteForm.lighting);
      formData.append('socket', this.batchWriteForm.socket);
      formData.append('general', this.batchWriteForm.general);
      formData.append('file', this.batchWriteForm.file);

      // 立即关闭对话框并显示成功消息
      this.batchWriteImportDialogVisible = false;
      this.$modal.msgSuccess('补助电数据发送成功，后台正在处理');

      // 后台发送请求，不阻塞UI
      batchWriteImport(formData).then(res => {
        console.log('批量写表请求成功:', res);
        this.getList(); // 刷新列表
      }).catch(err => {
        console.error('批量写表请求失败:', err);
        // 如果请求失败，显示错误消息但不重新打开对话框
        this.$modal.msgError('批量写表请求失败：' + (err.message || '网络错误'));
      });
    },
    openDeductDialog() {
      this.deductImportDialogVisible = true;
      // 重置表单
      this.deductForm = {
        file: null,
      };
    },
    handleDeductFileChange(file) {
      this.deductForm.file = file.raw;
    },
    submitDeductImport() {
      if (!this.deductForm.file) {
        this.$modal.msgError('请上传Excel文件');
        return;
      }
      const formData = new FormData();
      formData.append('file', this.deductForm.file);

      // 立即关闭对话框并显示成功消息
      this.deductImportDialogVisible = false;
      this.$modal.msgSuccess('批量扣电数据发送成功，后台正在处理');

      // 后台发送请求，不阻塞UI
      batchDeductImport(formData).then(res => {
        console.log('批量扣电请求成功:', res);
        this.getList(); // 刷新列表
      }).catch(err => {
        console.error('批量扣电请求失败:', err);
        // 如果请求失败，显示错误消息但不重新打开对话框
        this.$modal.msgError('批量扣电请求失败：' + (err.message || '网络错误'));
      });
    },
    openSubsidyDialog() {
      this.subsidyImportDialogVisible = true;
      // 重置表单
      this.subsidyForm = {
        file: null,
      };
    },
    handleSubsidyFileChange(file) {
      this.subsidyForm.file = file.raw;
    },
    submitSubsidyImport() {
      if (!this.subsidyForm.file) {
        this.$modal.msgError('请上传Excel文件');
        return;
      }
      const formData = new FormData();
      formData.append('file', this.subsidyForm.file);

      // 立即关闭对话框并显示成功消息
      this.subsidyImportDialogVisible = false;
      this.$modal.msgSuccess('批量补助电数据发送成功，后台正在处理');

      // 后台发送请求，不阻塞UI
      batchSubsidyImport(formData).then(res => {
        console.log('批量补助电请求成功:', res);
        this.getList(); // 刷新列表
      }).catch(err => {
        console.error('批量补助电请求失败:', err);
        // 如果请求失败，显示错误消息但不重新打开对话框
        this.$modal.msgError('批量补助电请求失败：' + (err.message || '网络错误'));
      });
    },

    /** 加载收发器类型树 */
    loadMeterTypeTree() {
      getMeterTypeTree().then(response => {
        this.meterTypeTree = response.data || [];
      }).catch(error => {
        console.error('获取收发器类型树失败:', error);
        this.meterTypeTree = [];
      });
    },

    /** 刷新收发器类型树 */
    refreshMeterTypeTree() {
      this.loadMeterTypeTree();
      this.$modal.msgSuccess('刷新成功');
    },

    /** 处理树节点点击 */
    handleTreeNodeClick(data) {
      this.currentSelectedMeterType = data;

      // 设置查询参数
      this.queryParams.meterType = data.typeName;

      // 判断是父类还是子类
      let queryType = 'exact'; // 默认精准查询
      if (data.children && data.children.length > 0) {
        // 如果有子节点，说明是父类，使用模糊查询
        queryType = 'fuzzy';
      }

      this.queryParams.queryType = queryType;

      // 执行查询
      this.handleQuery();
    },
  },
};
</script>

<style scoped>
.import-container {
  padding: 20px;
}

.upload-demo {
  width: 100%;
}

.el-upload {
  width: 100%;
}

.el-upload-dragger {
  width: 100%;
  height: 200px;
}

.template-download {
  margin-top: 20px;
  text-align: center;
}

.el-upload__tip {
  color: #909399;
  font-size: 12px;
  margin-top: 10px;
}

.el-upload__text {
  color: #606266;
  font-size: 14px;
  text-align: center;
  margin: 10px 0;
}

.el-upload__text em {
  color: #409EFF;
  font-style: normal;
}

.batch-write-form {
  margin-bottom: 20px;
}

/* 主容器样式 */
.meter-container {
  display: flex;
  height: 100vh;
  overflow: hidden;
}

/* 左侧树形面板 */
.left-tree-panel {
  width: 10%;
  min-width: 180px;
  background: #fff;
  border-right: 1px solid #e8e8e8;
  display: flex;
  flex-direction: column;
  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.08);
}

.tree-header {
  padding: 16px;
  border-bottom: 1px solid #e8e8e8;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #fafafa;
}

.tree-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.tree-content {
  flex: 1;
  overflow-y: auto;
  padding: 10px;
}

.tree-content::-webkit-scrollbar {
  width: 6px;
}

.tree-content::-webkit-scrollbar-thumb {
  background-color: #ddd;
  border-radius: 3px;
}

.tree-content::-webkit-scrollbar-thumb:hover {
  background-color: #bbb;
}

/* 树节点样式 */
.custom-tree-node {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 14px;
  padding-right: 8px;
}

.tree-node-label {
  display: flex;
  align-items: center;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.tree-node-label i {
  margin-right: 6px;
  color: #409EFF;
}

/* 右侧内容面板 */
.right-content-panel {
  flex: 1;
  width: 90%;
  overflow: auto;
  background: #f5f7fa;
}

/* Element UI tree 的样式调整 */
.left-tree-panel >>> .el-tree-node__content {
  height: 36px;
  line-height: 36px;
  border-radius: 4px;
  margin-bottom: 2px;
  transition: all 0.3s;
}

.left-tree-panel >>> .el-tree-node__content:hover {
  background-color: #f0f7ff;
}

.left-tree-panel >>> .el-tree-node.is-current > .el-tree-node__content {
  background-color: #e6f7ff;
  color: #1890ff;
  font-weight: 500;
}

.left-tree-panel >>> .el-tree-node__expand-icon {
  color: #666;
}

.left-tree-panel >>> .el-tree-node__expand-icon.is-leaf {
  color: transparent;
}

/* 按钮区域样式优化 */
.Jcommon-head {
  padding-top: 8px;
}

.Jcommon-head .el-button--mini {
  padding: 7px 10px;
  margin: 0;
}

.Jcommon-head .el-col {
  padding-left: 4px;
  padding-right: 4px;
  margin-bottom: 4px;
}
</style>
