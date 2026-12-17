import { ReactElement, useEffect, useState } from 'react'

import type { NextPageWithLayout } from '@/types/next-page'
import User from '@/components/layouts/user'
import {
  Button,
  Col,
  DatePicker,
  Divider,
  Form,
  Input,
  message,
  notification,
  Row,
  Select,
  SelectProps,
  Space
} from 'antd'
import router from 'next/router'
import { notificationError } from '@/helpers/notification'
import axios from 'axios'
import { repairService } from '@/services/repair'
import { Brand, Repair } from '@/types/repair'
import { UserInfo } from '@/types/user'
import { accessaryService } from '@/services/accessary'

const Create: NextPageWithLayout = () => {
  const [staffOptions, setStaffOptions] = useState<SelectProps['options']>([])
  const [brandOptions, setBrandOptions] = useState<SelectProps['options']>([])

  const [loading, setLoading] = useState<boolean>(false)

  const fetchListService = async () => {
    try {
      const staffRes = await accessaryService.getListUser()
      const staff = (staffRes || []).filter(staff => staff?.role === 'staff')
      formatStaff(staff)
      const brandRes = await repairService.getListBrand()
      if (brandRes) {
        formatBrand(brandRes)
      }
    } catch {
      notification.destroy()
      notificationError('Không tìm thấy dữ liệu')
    }
  }

  useEffect(() => {
    fetchListService()
  }, [])

  const formatBrand = (brands: Brand[]) => {
    const options = [{ value: 0, label: '--Thương hiệu--' }]
    ;(brands || []).forEach(val => {
      options.push({
        value: val.id,
        label: val.name
      })
    })
    setBrandOptions(options)
  }

  const formatStaff = (staffs: UserInfo[]) => {
    const options = [{ value: 0, label: '--Nhân viên--' }]
    ;(staffs || []).forEach(val => {
      options.push({
        value: val.id,
        label: val.name
      })
    })
    setStaffOptions(options)
  }

  const [messageSuccess, contextHolder] = message.useMessage()
  const onSubmit = async (repair: Repair) => {
    try {
      setLoading(true)
      await repairService.addRepair(repair)
      messageSuccess.success({
        type: 'success',
        content: 'Tạo phiếu sửa chữa mới thành công!',
        duration: 3,
        onClose: () => router.push('/user/repair')
      })
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        const status = error.response?.status
        if (status === 500) {
          notification.destroy()
          notificationError('Có lỗi xảy ra!')
        }
      } else {
        notification.destroy()
        notificationError('Vui lòng nhập đủ dữ liệu !')
      }
    } finally {
      setLoading(false)
    }
  }
  return (
    <div
      style={{
        margin: '5px 20px',
        background: '#fff',
        padding: '10px 10px',
        borderRadius: '6px',
        height: '100%'
      }}
    >
      {contextHolder}
      <Divider style={{ fontSize: '20px', fontWeight: 'bold' }} plain>
        Thông tin khách hàng
      </Divider>
      <Form
        labelCol={{ span: 6 }}
        wrapperCol={{ span: 14 }}
        size="large"
        style={{ width: '100%' }}
        initialValues={{ remember: true }}
        onFinish={onSubmit}
        autoComplete="off"
      >
        <Form.Item
          label="Họ và tên"
          name="name"
          rules={[
            {
              required: true,
              whitespace: true,
              message: 'Vui lòng nhập họ và tên!'
            },
            { max: 255, message: 'Họ và tên không được vượt quá 255 ký tự!' }
          ]}
        >
          <Input maxLength={255} />
        </Form.Item>
        <Form.Item
          label="Số điện thoại"
          name="phone"
          rules={[
            { required: true, message: 'Vui lòng nhập số điện thoại!' },
            {
              pattern: /^[0-9]{10}$/,
              message: 'Số điện thoại phải gồm 10 chữ số!'
            }
          ]}
        >
          <Input maxLength={10} />
        </Form.Item>
        <Form.Item
          label="Địa chỉ"
          name="address"
          rules={[
            {
              required: true,
              whitespace: true,
              message: 'Vui lòng nhập địa chỉ!'
            },
            { max: 255, message: 'Địa chỉ không được vượt quá 255 ký tự!' }
          ]}
        >
          <Input maxLength={255} />
        </Form.Item>
        <Divider
          style={{ border: 0, fontWeight: 'bold' }}
          orientation="left"
          plain
        >
          Thông tin xe
        </Divider>
        <Row>
          <Col span={7}>
            <Form.Item
              label="Biển số xe"
              name="licensePlates"
              rules={[
                {
                  required: true,
                  whitespace: true,
                  message: 'Vui lòng nhập biển số xe!'
                },
                {
                  max: 255,
                  message: 'Biển số xe không được vượt quá 255 ký tự!'
                }
              ]}
            >
              <Input maxLength={255} />
            </Form.Item>
            <Form.Item
              label="Loại xe"
              name="typeVehicle"
              initialValue="Xe ga"
              rules={[{ required: true, message: 'Vui lòng chọn loại xe!' }]}
            >
              <Select
                style={{ width: '100%' }}
                options={[
                  { value: 'Xe ga', label: 'Xe ga' },
                  { value: 'Xe số', label: 'Xe số' },
                  { value: 'Xe côn', label: 'Xe côn' }
                ]}
              />
            </Form.Item>
            <Form.Item
              label="Năm sản suất"
              name="yearProduct"
              rules={[
                { pattern: /^[0-9]*$/, message: 'Năm sản xuất phải là số!' },
                {
                  validator: (_, value) => {
                    if (!value) return Promise.resolve()
                    const year = Number(value)
                    if (year >= 1900 && year <= new Date().getFullYear() + 1) {
                      return Promise.resolve()
                    }
                    return Promise.reject(
                      new Error(
                        `Năm sản xuất phải từ 1900 đến ${
                          new Date().getFullYear() + 1
                        }!`
                      )
                    )
                  }
                }
              ]}
            >
              <Input maxLength={4} />
            </Form.Item>
          </Col>
          <Col span={7}>
            <Form.Item
              label="Số khung"
              name="frameNumber"
              rules={[
                { pattern: /^[0-9]*$/, message: 'Số khung phải là số!' },
                {
                  validator: (_, value) =>
                    !value || Number(value) <= 2147483647
                      ? Promise.resolve()
                      : Promise.reject(
                          new Error('Số khung quá lớn (tối đa 2147483647)!')
                        )
                }
              ]}
            >
              <Input maxLength={10} />
            </Form.Item>
            <Form.Item
              label="Màu sơn"
              name="color"
              rules={[
                {
                  required: true,
                  whitespace: true,
                  message: 'Vui lòng nhập màu sơn!'
                },
                { max: 255, message: 'Màu sơn không được vượt quá 255 ký tự!' }
              ]}
            >
              <Input maxLength={255} />
            </Form.Item>
            <Form.Item
              label="Dung tích"
              name="capacity"
              rules={[
                {
                  required: true,
                  whitespace: true,
                  message: 'Vui lòng nhập dung tích!'
                },
                {
                  max: 255,
                  message: 'Dung tích không được vượt quá 255 ký tự!'
                }
              ]}
            >
              <Input maxLength={255} />
            </Form.Item>
          </Col>
          <Col span={10}>
            <Form.Item
              label="Hãng xe"
              name="brand"
              initialValue={1}
              rules={[
                { required: true, message: 'Vui lòng chọn hãng xe!' },
                {
                  validator: (_, value) =>
                    value && value !== 0
                      ? Promise.resolve()
                      : Promise.reject(new Error('Vui lòng chọn hãng xe!'))
                }
              ]}
            >
              <Select style={{ width: '100%' }} options={brandOptions} />
            </Form.Item>
            <Form.Item
              label="Model"
              name="model"
              rules={[
                { max: 255, message: 'Model không được vượt quá 255 ký tự!' }
              ]}
            >
              <Input maxLength={255} />
            </Form.Item>
            <Form.Item
              label="Số KM"
              name="kmNumber"
              rules={[
                { required: true, message: 'Vui lòng nhập số công tơ mét!' },
                {
                  pattern: /^[0-9]+$/,
                  message: 'Số KM phải là số nguyên dương!'
                },
                {
                  validator: (_, value) =>
                    !value || Number(value) <= 2147483647
                      ? Promise.resolve()
                      : Promise.reject(
                          new Error('Số KM quá lớn (tối đa 2147483647)!')
                        )
                }
              ]}
            >
              <Input maxLength={10} />
            </Form.Item>
          </Col>
        </Row>
        <Divider
          style={{ border: 0, fontWeight: 'bold' }}
          orientation="left"
          plain
        >
          Thông tin phiếu nhận
        </Divider>
        <Row>
          <Col span={7}>
            <Form.Item
              label="Mã Phiếu"
              name="repairCode"
              rules={[
                {
                  required: true,
                  whitespace: true,
                  message: 'Vui lòng nhập mã phiếu!'
                },
                {
                  max: 255,
                  message: 'Mã phiếu không được vượt quá 255 ký tự!'
                }
              ]}
            >
              <Input maxLength={255} />
            </Form.Item>
            <Form.Item label="Trạng thái" name="state" initialValue={1}>
              <span style={{ fontSize: 18, marginLeft: 15 }}>Tiếp nhận</span>
            </Form.Item>
            <Form.Item
              label="Người nhận"
              name="staff"
              initialValue={0}
              rules={[
                { required: true, message: 'Vui lòng chọn người nhận!' },
                {
                  validator: (_, value) =>
                    value && value !== 0
                      ? Promise.resolve()
                      : Promise.reject(new Error('Vui lòng chọn người nhận!'))
                }
              ]}
            >
              <Select style={{ width: '100%' }} options={staffOptions} />
            </Form.Item>
          </Col>
          <Col span={7}>
            <Form.Item
              label="Ngày lập"
              name="created_at"
              rules={[
                {
                  required: true,
                  message: 'Vui lòng chọn ngày lập!'
                },
                {
                  validator: (_, value) => {
                    if (!value) return Promise.resolve()
                    const year = value.year()
                    return year >= 1970 && year <= 2037
                      ? Promise.resolve()
                      : Promise.reject(new Error('Năm phải từ 1970 đến 2037!'))
                  }
                }
              ]}
            >
              <DatePicker />
            </Form.Item>
            <Form.Item
              label="Ngày hẹn"
              name="appointmentDate"
              dependencies={['created_at']}
              rules={[
                {
                  required: true,
                  message: 'Vui lòng chọn ngày hẹn!'
                },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value) return Promise.resolve()
                    const year = value.year()
                    if (year < 1970 || year > 2037) {
                      return Promise.reject(
                        new Error('Năm phải từ 1970 đến 2037!')
                      )
                    }
                    const createdAt = getFieldValue('created_at')
                    if (
                      createdAt &&
                      value.startOf('day').isBefore(createdAt.startOf('day'))
                    ) {
                      return Promise.reject(
                        new Error('Ngày hẹn không được trước ngày lập!')
                      )
                    }
                    return Promise.resolve()
                  }
                })
              ]}
            >
              <DatePicker />
            </Form.Item>
            <Form.Item
              label="Ghi chú"
              name="note"
              rules={[
                { max: 255, message: 'Ghi chú không được vượt quá 255 ký tự!' }
              ]}
            >
              <Input maxLength={255} />
            </Form.Item>
          </Col>
          <Col span={10}>
            <Form.Item
              label="Dịch vụ"
              name="service"
              initialValue="Bảo dưỡng"
              rules={[{ required: true, message: 'Vui lòng chọn dịch vụ!' }]}
            >
              <Select
                style={{ width: '100%' }}
                options={[
                  { value: 'Bảo dưỡng', label: 'Bảo dưỡng' },
                  { value: 'Sửa chữa', label: 'Sửa chữa' }
                ]}
              />
            </Form.Item>
            <Form.Item
              label="Hiện trạng xe"
              name="vehicleCondition"
              rules={[
                {
                  max: 255,
                  message: 'Hiện trạng xe không được vượt quá 255 ký tự!'
                }
              ]}
            >
              <Input maxLength={255} />
            </Form.Item>
            <Form.Item
              label="Yêu cầu khách hàng"
              name="customerRequest"
              rules={[
                {
                  max: 255,
                  message: 'Yêu cầu khách hàng không được vượt quá 255 ký tự!'
                }
              ]}
            >
              <Input maxLength={255} />
            </Form.Item>
          </Col>
        </Row>
        <Divider />

        <Form.Item>
          <Space
            style={{ display: 'flex', justifyContent: 'end', marginRight: 50 }}
          >
            <Button
              type="primary"
              htmlType="submit"
              size="large"
              loading={loading}
            >
              Tạo mới
            </Button>
            <Button size="large" onClick={() => router.push('/user/repair')}>
              Quay lại
            </Button>
          </Space>
        </Form.Item>
      </Form>
    </div>
  )
}

Create.getLayout = function getLayout(page: ReactElement) {
  return <User>{page}</User>
}

export default Create
