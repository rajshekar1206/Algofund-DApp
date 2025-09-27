from pyteal import *

# Globals:
#   goal: uint64 (ALGOs in microalgos)
#   deadline: uint64 (round)
#   creator: bytes (addr)
#
# Methods:
#   create(goal, deadline)
#   donate()
#   withdraw()
#   refund()

def approval_program():
    goal_key = Bytes("G")
    deadline_key = Bytes("D")
    creator_key = Bytes("C")

    on_create = Seq(
        Assert(Txn.application_args.length() == Int(2)),
        App.globalPut(goal_key, Btoi(Txn.application_args[0])),
        App.globalPut(deadline_key, Btoi(Txn.application_args[1])),
        App.globalPut(creator_key, Txn.sender()),
        Approve(),
    )

    is_creator = Txn.sender() == App.globalGet(creator_key)
    now = Global.round()

    on_donate = Seq(
        # In practice, validate grouped payment in Gtxn[0]
        Assert(now <= App.globalGet(deadline_key)),
        Approve(),
    )

    on_withdraw = Seq(
        Assert(is_creator),
        Assert(now > App.globalGet(deadline_key)),
        # In practice, check balance >= goal and transfer to creator
        Approve(),
    )

    on_refund = Seq(
        Assert(now > App.globalGet(deadline_key)),
        # Donors can be refunded via logic in a more advanced version
        Approve(),
    )

    program = Cond(
        [Txn.application_id() == Int(0), on_create],
        [Txn.on_completion() == OnComplete.NoOp, Cond(
            [Txn.application_args[0] == Bytes("donate"), on_donate],
            [Txn.application_args[0] == Bytes("withdraw"), on_withdraw],
            [Txn.application_args[0] == Bytes("refund"), on_refund],
        )],
        [Txn.on_completion() == OnComplete.DeleteApplication, Return(is_creator)],
        [Txn.on_completion() == OnComplete.UpdateApplication, Return(is_creator)],
        [Txn.on_completion() == OnComplete.OptIn, Approve()],
        [Txn.on_completion() == OnComplete.CloseOut, Approve()],
    )

    return program

if __name__ == "__main__":
    print(compileTeal(approval_program(), mode=Mode.Application, version=8))
