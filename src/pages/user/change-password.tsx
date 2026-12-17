import React, { ReactElement, useState } from 'react'
import { useRouter } from 'next/router'

import { Button, Form, Input } from 'antd'
import axios from 'axios'
import type { NextPageWithLayout } from '@/types/next-page'
import { ChangePasswordPayload } from '@/types/auth'
import User from '@/components/layouts/user'
import { AuthService } from '@/services/auth'
import { notificationError } from '@/helpers/notification'

const ChangePassword: NextPageWithLayout = () => {
  const router = useRouter()
  const [loading, setLoading] = useState<boolean>(false)

  const onSubmit = async (values: ChangePasswordPayload) => {
    setLoading(true)
    try {
      await AuthService.changePassword(values)
      router.push('/user')
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        notificationError('Đổi mật khẩu thất bại!')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      style={{
        background: 'white',
        display: 'flex',
        justifyContent: 'center',
        height: '100%'
      }}
    >
      <div
        style={{
          marginTop: 35,
          width: '25%'
        }}
      >
        <h2 className="homepage-title">Thay đổi mật khẩu</h2>
        <Form
          layout="vertical"
          name="basic"
          initialValues={{ remember: true }}
          onFinish={onSubmit}
          autoComplete="off"
        >
          <Form.Item
            label="Mật khẩu cũ"
            name="old_password"
            rules={[
              { required: true, message: 'Vui lòng nhập mật khẩu cũ!' },
              {
                max: 255,
                message: 'Mật khẩu cũ không được vượt quá 255 ký tự!'
              }
            ]}
          >
            <Input.Password maxLength={255} />
          </Form.Item>

          <Form.Item
            label="Mật khẩu mới"
            name="new_password"
            rules={[
              { required: true, message: 'Vui lòng nhập mật khẩu mới!' },
              { min: 6, message: 'Mật khẩu mới phải có ít nhất 6 ký tự!' },
              {
                max: 255,
                message: 'Mật khẩu mới không được vượt quá 255 ký tự!'
              }
            ]}
          >
            <Input.Password maxLength={255} />
          </Form.Item>

          <Form.Item
            label="Nhập lại mật khẩu mới"
            name="new_password_confirmation"
            dependencies={['new_password']}
            rules={[
              { required: true, message: 'Vui lòng nhập lại mật khẩu mới!' },
              {
                max: 255,
                message: 'Mật khẩu nhập lại không được vượt quá 255 ký tự!'
              },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('new_password') === value) {
                    return Promise.resolve()
                  }
                  return Promise.reject(
                    new Error('Mật khẩu nhập lại không khớp!')
                  )
                }
              })
            ]}
          >
            <Input.Password maxLength={255} />
          </Form.Item>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}
          >
            <Button type="primary" htmlType="submit" loading={loading}>
              Đổi mật khẩu
            </Button>
          </div>
        </Form>
      </div>
    </div>
  )
}

ChangePassword.getLayout = function getLayout(page: ReactElement) {
  return <User>{page}</User>
}

export default ChangePassword
